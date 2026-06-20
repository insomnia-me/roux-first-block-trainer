use crate::{FbState, PiecePlacement, SolveOptions, solve_first_block};
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ApiEnvelope<T: Serialize> {
    ok: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    data: Option<T>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<String>,
}

impl<T: Serialize> ApiEnvelope<T> {
    fn success(data: T) -> Self {
        Self {
            ok: true,
            data: Some(data),
            error: None,
        }
    }

    fn failure(error: impl ToString) -> Self {
        Self {
            ok: false,
            data: None,
            error: Some(error.to_string()),
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ValidationResult {
    valid: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SolveRequest {
    pieces: Vec<PiecePlacement>,
    #[serde(default)]
    options: SolveOptions,
}

#[wasm_bindgen]
pub fn validate_position_json(input: &str) -> String {
    let response = match serde_json::from_str::<Vec<PiecePlacement>>(input) {
        Ok(placements) => match FbState::from_placements(&placements) {
            Ok(_) => ApiEnvelope::success(ValidationResult { valid: true }),
            Err(error) => ApiEnvelope::<ValidationResult>::failure(error),
        },
        Err(error) => ApiEnvelope::<ValidationResult>::failure(format!("Invalid JSON: {error}")),
    };
    serde_json::to_string(&response).expect("API envelope is serializable")
}

#[wasm_bindgen]
pub fn solve_first_block_json(input: &str) -> String {
    let response = match serde_json::from_str::<SolveRequest>(input) {
        Ok(request) => match FbState::from_placements(&request.pieces) {
            Ok(state) => match solve_first_block(&state, request.options) {
                Ok(result) => ApiEnvelope::success(result),
                Err(error) => ApiEnvelope::failure(error),
            },
            Err(error) => ApiEnvelope::failure(error),
        },
        Err(error) => ApiEnvelope::failure(format!("Invalid JSON: {error}")),
    };
    serde_json::to_string(&response).expect("API envelope is serializable")
}

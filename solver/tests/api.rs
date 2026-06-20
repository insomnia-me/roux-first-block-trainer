use roux_fb_solver::{solve_first_block_json, validate_position_json};
use serde_json::{Value, json};

fn solved_placements() -> Value {
    json!([
        {"kind":"edge","piece":"WhiteGreen","slot":"DL","orientation":0},
        {"kind":"edge","piece":"GreenRed","slot":"BL","orientation":0},
        {"kind":"edge","piece":"GreenOrange","slot":"FL","orientation":0},
        {"kind":"corner","piece":"WhiteGreenRed","slot":"DBL","orientation":0},
        {"kind":"corner","piece":"WhiteGreenOrange","slot":"DFL","orientation":0}
    ])
}

#[test]
fn validation_api_returns_a_stable_json_envelope() {
    let response: Value =
        serde_json::from_str(&validate_position_json(&solved_placements().to_string())).unwrap();

    assert_eq!(response["ok"], true);
    assert_eq!(response["data"]["valid"], true);
}

#[test]
fn solve_api_returns_both_method_families() {
    let request = json!({
        "pieces": solved_placements(),
        "options": {"maxDepth": 6, "maxSolutionsPerMethod": 3}
    });
    let response: Value =
        serde_json::from_str(&solve_first_block_json(&request.to_string())).unwrap();

    assert_eq!(response["ok"], true);
    assert_eq!(response["data"]["squarePair"][0]["moveCount"], 0);
    assert_eq!(response["data"]["lineLine"][0]["moveCount"], 0);
    assert_eq!(
        response["data"]["squarePair"][0]["states"][0]["edges"][0]["slot"],
        "DL"
    );
    assert_eq!(
        response["data"]["squarePair"][0]["states"][0]["centers"],
        json!(["D", "U", "L", "R", "B", "F"])
    );
}

#[test]
fn malformed_input_returns_an_error_without_panicking() {
    let response: Value = serde_json::from_str(&validate_position_json("{nope")).unwrap();

    assert_eq!(response["ok"], false);
    assert!(response["error"].as_str().unwrap().contains("JSON"));
}

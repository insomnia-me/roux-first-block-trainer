use roux_fb_solver::{FbState, Intermediate, Method, Move, SolveOptions, solve_first_block};

fn scrambled(moves: &[Move]) -> FbState {
    let mut state = FbState::solved();
    for &mv in moves {
        state.apply_move(mv);
    }
    state
}

fn apply_solution(state: &FbState, moves: &[Move]) -> FbState {
    let mut result = state.clone();
    for &mv in moves {
        result.apply_move(mv);
    }
    result
}

#[test]
fn solved_position_has_zero_move_solution_for_both_methods() {
    let result = solve_first_block(&FbState::solved(), SolveOptions::default()).unwrap();

    assert_eq!(result.square_pair[0].method, Method::SquarePair);
    assert_eq!(result.square_pair[0].moves.len(), 0);
    assert_eq!(result.line_line[0].method, Method::LineLine);
    assert_eq!(result.line_line[0].moves.len(), 0);
}

#[test]
fn one_move_scramble_still_has_a_visible_two_stage_solution() {
    let state = scrambled(&[Move::L]);
    let result = solve_first_block(&state, SolveOptions::default()).unwrap();

    for solution in result.square_pair.iter().chain(result.line_line.iter()) {
        assert_eq!(solution.moves.len(), 2);
        assert!(solution.phase_boundary < solution.moves.len());
        assert_eq!(apply_solution(&state, &solution.moves), FbState::solved());
    }
}

#[test]
fn solutions_mark_a_real_intermediate_structure() {
    let state = scrambled(&[Move::U, Move::R, Move::FPrime]);
    let result = solve_first_block(
        &state,
        SolveOptions {
            max_depth: 8,
            max_solutions_per_method: 3,
        },
    )
    .unwrap();

    for solution in result.square_pair.iter().chain(result.line_line.iter()) {
        let mut phase_state = state.clone();
        for &mv in &solution.moves[..solution.phase_boundary] {
            phase_state.apply_move(mv);
        }
        assert!(
            solution.phase_boundary < solution.moves.len(),
            "a non-solved case must visibly contain both phases"
        );
        assert!(solution.intermediate.is_satisfied_by(&phase_state));

        for &mv in &solution.moves[solution.phase_boundary..] {
            phase_state.apply_move(mv);
            assert!(solution.intermediate.is_satisfied_by(&phase_state));
        }
        assert_eq!(phase_state, FbState::solved());
    }
}

#[test]
fn square_pair_can_choose_front_or_back_square() {
    let result = solve_first_block(
        &scrambled(&[Move::F]),
        SolveOptions {
            max_depth: 5,
            max_solutions_per_method: 3,
        },
    )
    .unwrap();

    assert!(result.square_pair.iter().all(|solution| matches!(
        solution.intermediate,
        Intermediate::FrontSquare | Intermediate::BackSquare
    )));
}

#[test]
fn reports_when_depth_limit_is_too_small() {
    let error = solve_first_block(
        &scrambled(&[Move::L, Move::F]),
        SolveOptions {
            max_depth: 0,
            max_solutions_per_method: 3,
        },
    )
    .unwrap_err();

    assert!(error.to_string().contains("depth"));
}

#[test]
fn recovers_a_short_roux_reader_influencing_case() {
    // Roux Reader example 5: F D R2 F2.
    let state = scrambled(&[Move::F2, Move::R2, Move::DPrime, Move::FPrime]);
    let result = solve_first_block(
        &state,
        SolveOptions {
            max_depth: 9,
            max_solutions_per_method: 3,
        },
    )
    .unwrap();

    assert!(result.square_pair[0].move_count <= 4);
    assert_eq!(
        apply_solution(&state, &result.square_pair[0].moves),
        FbState::solved()
    );
}

#[test]
fn recovers_a_six_move_roux_reader_case() {
    // Roux Reader example 10: U R' D F' r' F.
    let state = scrambled(&[
        Move::FPrime,
        Move::RWide,
        Move::F,
        Move::DPrime,
        Move::R,
        Move::UPrime,
    ]);
    let result = solve_first_block(
        &state,
        SolveOptions {
            max_depth: 10,
            max_solutions_per_method: 3,
        },
    )
    .unwrap();

    assert!(result.square_pair[0].move_count <= 6);
    assert_eq!(
        apply_solution(&state, &result.square_pair[0].moves),
        FbState::solved()
    );
}

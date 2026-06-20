use roux_fb_solver::{
    Center, Corner, CornerSlot, Edge, EdgeSlot, FbState, Move, PiecePlacement, ValidationError,
};

fn solved_state() -> FbState {
    FbState::solved()
}

#[test]
fn solved_state_contains_the_five_green_first_block_pieces() {
    let state = solved_state();

    assert_eq!(state.edge_slot(Edge::WhiteGreen), EdgeSlot::DL);
    assert_eq!(state.edge_slot(Edge::GreenRed), EdgeSlot::BL);
    assert_eq!(state.edge_slot(Edge::GreenOrange), EdgeSlot::FL);
    assert_eq!(state.corner_slot(Corner::WhiteGreenRed), CornerSlot::DBL);
    assert_eq!(state.corner_slot(Corner::WhiteGreenOrange), CornerSlot::DFL);
    assert_eq!(state.center_at(Center::Green), roux_fb_solver::Face::L);
    assert_eq!(state.center_at(Center::Red), roux_fb_solver::Face::B);
    assert_eq!(state.center_at(Center::Orange), roux_fb_solver::Face::F);
}

#[test]
fn a_move_followed_by_its_inverse_restores_the_state() {
    for &mv in Move::ALL {
        let mut state = solved_state();
        state.apply_move(mv);
        state.apply_move(mv.inverse());
        assert_eq!(state, solved_state(), "failed for {mv}");
    }
}

#[test]
fn four_quarter_turns_restore_the_state() {
    for &mv in Move::QUARTER_TURNS {
        let mut state = solved_state();
        for _ in 0..4 {
            state.apply_move(mv);
        }
        assert_eq!(state, solved_state(), "failed for {mv}");
    }
}

#[test]
fn parses_standard_roux_notation() {
    assert_eq!("R".parse::<Move>().unwrap(), Move::R);
    assert_eq!("M'".parse::<Move>().unwrap(), Move::MPrime);
    assert_eq!("u2".parse::<Move>().unwrap(), Move::UWide2);
    assert_eq!(Move::R.to_string(), "R");
    assert_eq!(Move::MPrime.to_string(), "M'");
}

#[test]
fn validates_unique_slots_and_complete_piece_set() {
    let placements = vec![
        PiecePlacement::edge(Edge::WhiteGreen, EdgeSlot::UF, 0),
        PiecePlacement::edge(Edge::GreenRed, EdgeSlot::UF, 1),
        PiecePlacement::edge(Edge::GreenOrange, EdgeSlot::BR, 0),
        PiecePlacement::corner(Corner::WhiteGreenRed, CornerSlot::UFR, 0),
        PiecePlacement::corner(Corner::WhiteGreenOrange, CornerSlot::UBL, 2),
    ];

    assert_eq!(
        FbState::from_placements(&placements).unwrap_err(),
        ValidationError::OccupiedEdgeSlot(EdgeSlot::UF)
    );
}

#[test]
fn rejects_invalid_orientation_values() {
    let placements = vec![
        PiecePlacement::edge(Edge::WhiteGreen, EdgeSlot::UF, 2),
        PiecePlacement::edge(Edge::GreenRed, EdgeSlot::FR, 0),
        PiecePlacement::edge(Edge::GreenOrange, EdgeSlot::BR, 0),
        PiecePlacement::corner(Corner::WhiteGreenRed, CornerSlot::UFR, 0),
        PiecePlacement::corner(Corner::WhiteGreenOrange, CornerSlot::UBL, 0),
    ];

    assert_eq!(
        FbState::from_placements(&placements).unwrap_err(),
        ValidationError::InvalidEdgeOrientation(2)
    );
}

#[test]
fn l_turn_matches_the_frontend_demo_coordinates() {
    let mut state = FbState::solved();
    state.apply_move(Move::L);

    assert_eq!(state.edge_slot(Edge::WhiteGreen), EdgeSlot::BL);
    assert_eq!(state.edge_slot(Edge::GreenRed), EdgeSlot::UL);
    assert_eq!(state.edge_slot(Edge::GreenOrange), EdgeSlot::DL);
    assert_eq!(state.corner_slot(Corner::WhiteGreenRed), CornerSlot::UBL);
    assert_eq!(state.corner_orientation(Corner::WhiteGreenRed), 2);
    assert_eq!(state.corner_slot(Corner::WhiteGreenOrange), CornerSlot::DBL);
    assert_eq!(state.corner_orientation(Corner::WhiteGreenOrange), 1);
}

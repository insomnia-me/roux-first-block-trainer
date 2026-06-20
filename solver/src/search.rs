use crate::{
    Center, Corner, CornerSlot, CornerState, Edge, EdgeSlot, EdgeState, FbState, Move, MoveKind,
    apply_center_move, apply_corner_move, apply_edge_move,
};
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, VecDeque},
    sync::OnceLock,
};
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Method {
    SquarePair,
    LineLine,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Intermediate {
    FrontSquare,
    BackSquare,
    ELine,
}

impl Intermediate {
    pub fn is_satisfied_by(self, state: &FbState) -> bool {
        if state.center_at(Center::Green) != crate::Face::L {
            return false;
        }
        match self {
            Self::FrontSquare => {
                edge_solved(state, Edge::WhiteGreen, EdgeSlot::DL)
                    && edge_solved(state, Edge::GreenOrange, EdgeSlot::FL)
                    && corner_solved(state, Corner::WhiteGreenOrange, CornerSlot::DFL)
            }
            Self::BackSquare => {
                edge_solved(state, Edge::WhiteGreen, EdgeSlot::DL)
                    && edge_solved(state, Edge::GreenRed, EdgeSlot::BL)
                    && corner_solved(state, Corner::WhiteGreenRed, CornerSlot::DBL)
            }
            Self::ELine => {
                edge_solved(state, Edge::GreenRed, EdgeSlot::BL)
                    && edge_solved(state, Edge::GreenOrange, EdgeSlot::FL)
            }
        }
    }

    fn method(self) -> Method {
        match self {
            Self::FrontSquare | Self::BackSquare => Method::SquarePair,
            Self::ELine => Method::LineLine,
        }
    }
}

fn edge_solved(state: &FbState, piece: Edge, slot: EdgeSlot) -> bool {
    state.edge_slot(piece) == slot && state.edge_orientation(piece) == 0
}

fn corner_solved(state: &FbState, piece: Corner, slot: CornerSlot) -> bool {
    state.corner_slot(piece) == slot && state.corner_orientation(piece) == 0
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveOptions {
    pub max_depth: usize,
    pub max_solutions_per_method: usize,
}

impl Default for SolveOptions {
    fn default() -> Self {
        Self {
            max_depth: 10,
            max_solutions_per_method: 3,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Solution {
    pub method: Method,
    pub moves: Vec<Move>,
    pub move_count: usize,
    pub phase_boundary: usize,
    pub intermediate: Intermediate,
    pub states: Vec<FbState>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveResult {
    pub square_pair: Vec<Solution>,
    pub line_line: Vec<Solution>,
}

#[derive(Debug, Error, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum SolveError {
    #[error("no {method:?} solution found within depth {max_depth}")]
    DepthLimit { method: Method, max_depth: usize },
}

pub fn solve_first_block(
    state: &FbState,
    options: SolveOptions,
) -> Result<SolveResult, SolveError> {
    let square_pair = solve_method(
        state,
        &[Intermediate::FrontSquare, Intermediate::BackSquare],
        options,
    )?;
    let line_line = solve_method(state, &[Intermediate::ELine], options)?;
    Ok(SolveResult {
        square_pair,
        line_line,
    })
}

fn solve_method(
    start: &FbState,
    intermediates: &[Intermediate],
    options: SolveOptions,
) -> Result<Vec<Solution>, SolveError> {
    let method = intermediates[0].method();
    for depth in 0..=options.max_depth {
        let mut found = Vec::new();
        for &intermediate in intermediates {
            let mut search = Search {
                start: start.clone(),
                target_depth: depth,
                max_solutions: options.max_solutions_per_method,
                intermediate,
                solutions: Vec::new(),
                visited: Vec::new(),
            };
            let mut path = Vec::with_capacity(depth);
            search.dfs(start.clone(), false, None, None, &mut path);
            found.extend(search.solutions);
        }
        if !found.is_empty() {
            found.sort_by(solution_order);
            found.dedup_by(|a, b| a.moves == b.moves && a.phase_boundary == b.phase_boundary);
            found.truncate(options.max_solutions_per_method);
            return Ok(found);
        }
    }
    Err(SolveError::DepthLimit {
        method,
        max_depth: options.max_depth,
    })
}

fn solution_order(a: &Solution, b: &Solution) -> std::cmp::Ordering {
    ergonomic_score(&a.moves)
        .cmp(&ergonomic_score(&b.moves))
        .then_with(|| {
            a.moves
                .iter()
                .map(ToString::to_string)
                .cmp(b.moves.iter().map(ToString::to_string))
        })
}

fn ergonomic_score(moves: &[Move]) -> (usize, usize) {
    let slices = moves
        .iter()
        .filter(|mv| matches!(mv.kind(), MoveKind::M | MoveKind::E | MoveKind::S))
        .count();
    let doubles = moves
        .iter()
        .filter(|mv| mv.to_string().ends_with('2'))
        .count();
    (slices, doubles)
}

struct Search {
    start: FbState,
    target_depth: usize,
    max_solutions: usize,
    intermediate: Intermediate,
    solutions: Vec<Solution>,
    visited: Vec<(FbState, bool)>,
}

impl Search {
    fn dfs(
        &mut self,
        state: FbState,
        phase_two: bool,
        phase_boundary: Option<usize>,
        last_kind: Option<MoveKind>,
        path: &mut Vec<Move>,
    ) {
        if self.solutions.len() >= self.max_solutions {
            return;
        }

        let remaining = self.target_depth.saturating_sub(path.len());
        if heuristic(&state) > remaining {
            return;
        }

        if phase_two && state == FbState::solved() && path.len() == self.target_depth {
            self.solutions.push(make_solution(
                &self.start,
                path,
                phase_boundary.unwrap_or(path.len()),
                self.intermediate,
            ));
            return;
        }
        let zero_move_solved_case = self.target_depth == 0 && self.start == FbState::solved();
        if !phase_two
            && self.intermediate.is_satisfied_by(&state)
            && (path.len() < self.target_depth || zero_move_solved_case)
        {
            self.dfs(state.clone(), true, Some(path.len()), last_kind, path);
        }
        if path.len() == self.target_depth {
            return;
        }

        let key = (state.clone(), phase_two);
        if self.visited.contains(&key) {
            return;
        }
        self.visited.push(key);

        for &mv in ordered_moves() {
            if Some(mv.kind()) == last_kind {
                continue;
            }
            let mut next = state.clone();
            next.apply_move(mv);
            if phase_two && !self.intermediate.is_satisfied_by(&next) {
                continue;
            }
            path.push(mv);
            self.dfs(next, phase_two, phase_boundary, Some(mv.kind()), path);
            path.pop();
            if self.solutions.len() >= self.max_solutions {
                break;
            }
        }
        self.visited.pop();
    }
}

fn make_solution(
    start: &FbState,
    moves: &[Move],
    phase_boundary: usize,
    intermediate: Intermediate,
) -> Solution {
    let mut current = start.clone();
    let mut states = vec![current.clone()];
    for &mv in moves {
        current.apply_move(mv);
        states.push(current.clone());
    }
    debug_assert_eq!(current, FbState::solved());
    Solution {
        method: intermediate.method(),
        moves: moves.to_vec(),
        move_count: moves.len(),
        phase_boundary,
        intermediate,
        states,
    }
}

fn ordered_moves() -> &'static [Move] {
    Move::ALL
}

struct Heuristics {
    edges: [HashMap<EdgeState, usize>; 3],
    corners: [HashMap<CornerState, usize>; 2],
    centers: [HashMap<crate::Face, usize>; 6],
    patterns: Vec<HashMap<PatternState, usize>>,
}

fn heuristic(state: &FbState) -> usize {
    let tables = HEURISTICS.get_or_init(build_heuristics);
    let edge = Edge::ALL
        .into_iter()
        .map(|piece| {
            let value = EdgeState {
                slot: state.edge_slot(piece),
                orientation: state.edge_orientation(piece),
            };
            tables.edges[piece as usize][&value]
        })
        .max()
        .unwrap_or(0);
    let corner = Corner::ALL
        .into_iter()
        .map(|piece| {
            let value = CornerState {
                slot: state.corner_slot(piece),
                orientation: state.corner_orientation(piece),
            };
            tables.corners[piece as usize][&value]
        })
        .max()
        .unwrap_or(0);
    let center = [
        Center::White,
        Center::Yellow,
        Center::Green,
        Center::Blue,
        Center::Red,
        Center::Orange,
    ]
    .into_iter()
    .map(|piece| tables.centers[piece as usize][&state.center_at(piece)])
    .max()
    .unwrap_or(0);
    let pattern = tables
        .patterns
        .iter()
        .map(|table| table[&PatternState::project(state, table_pattern(table))])
        .max()
        .unwrap_or(0);
    edge.max(corner).max(center).max(pattern)
}

static HEURISTICS: OnceLock<Heuristics> = OnceLock::new();

fn build_heuristics() -> Heuristics {
    let solved = FbState::solved();
    let pattern_masks = [
        PatternMask::front_square(),
        PatternMask::back_square(),
        PatternMask::e_line(),
        PatternMask::d_line(),
    ];
    Heuristics {
        edges: Edge::ALL.map(|piece| {
            bfs(
                EdgeState {
                    slot: solved.edge_slot(piece),
                    orientation: solved.edge_orientation(piece),
                },
                apply_edge_move,
            )
        }),
        corners: Corner::ALL.map(|piece| {
            bfs(
                CornerState {
                    slot: solved.corner_slot(piece),
                    orientation: solved.corner_orientation(piece),
                },
                apply_corner_move,
            )
        }),
        centers: [
            Center::White,
            Center::Yellow,
            Center::Green,
            Center::Blue,
            Center::Red,
            Center::Orange,
        ]
        .map(|piece| bfs(solved.center_at(piece), apply_center_move)),
        patterns: pattern_masks
            .into_iter()
            .map(|mask| bfs_pattern(PatternState::project_with_mask(&solved, mask), mask))
            .collect(),
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct PatternMask {
    edges: [bool; 3],
    corners: [bool; 2],
}

impl PatternMask {
    const fn front_square() -> Self {
        Self {
            edges: [true, false, true],
            corners: [false, true],
        }
    }

    const fn back_square() -> Self {
        Self {
            edges: [true, true, false],
            corners: [true, false],
        }
    }

    const fn e_line() -> Self {
        Self {
            edges: [false, true, true],
            corners: [false, false],
        }
    }

    const fn d_line() -> Self {
        Self {
            edges: [true, false, false],
            corners: [true, true],
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct PatternState {
    edges: [Option<EdgeState>; 3],
    corners: [Option<CornerState>; 2],
    green_center: crate::Face,
}

impl PatternState {
    fn project_with_mask(state: &FbState, mask: PatternMask) -> Self {
        Self {
            edges: Edge::ALL.map(|piece| {
                mask.edges[piece as usize].then_some(EdgeState {
                    slot: state.edge_slot(piece),
                    orientation: state.edge_orientation(piece),
                })
            }),
            corners: Corner::ALL.map(|piece| {
                mask.corners[piece as usize].then_some(CornerState {
                    slot: state.corner_slot(piece),
                    orientation: state.corner_orientation(piece),
                })
            }),
            green_center: state.center_at(Center::Green),
        }
    }

    fn project(state: &FbState, mask: PatternMask) -> Self {
        Self::project_with_mask(state, mask)
    }

    fn apply(self, mv: Move) -> Self {
        Self {
            edges: self
                .edges
                .map(|edge| edge.map(|value| apply_edge_move(value, mv))),
            corners: self
                .corners
                .map(|corner| corner.map(|value| apply_corner_move(value, mv))),
            green_center: apply_center_move(self.green_center, mv),
        }
    }
}

fn bfs_pattern(goal: PatternState, _mask: PatternMask) -> HashMap<PatternState, usize> {
    let mut distances = HashMap::from([(goal, 0)]);
    let mut queue = VecDeque::from([goal]);
    while let Some(state) = queue.pop_front() {
        let depth = distances[&state];
        for &mv in Move::ALL {
            let next = state.apply(mv);
            if let std::collections::hash_map::Entry::Vacant(entry) = distances.entry(next) {
                entry.insert(depth + 1);
                queue.push_back(next);
            }
        }
    }
    distances
}

fn table_pattern(table: &HashMap<PatternState, usize>) -> PatternMask {
    let key = table
        .keys()
        .next()
        .expect("pattern table always contains its goal");
    PatternMask {
        edges: key.edges.map(|edge| edge.is_some()),
        corners: key.corners.map(|corner| corner.is_some()),
    }
}

fn bfs<T>(goal: T, transition: fn(T, Move) -> T) -> HashMap<T, usize>
where
    T: Copy + Eq + std::hash::Hash,
{
    let mut distances = HashMap::from([(goal, 0)]);
    let mut queue = VecDeque::from([goal]);
    while let Some(state) = queue.pop_front() {
        let depth = distances[&state];
        for &mv in Move::ALL {
            let next = transition(state, mv);
            if let std::collections::hash_map::Entry::Vacant(entry) = distances.entry(next) {
                entry.insert(depth + 1);
                queue.push_back(next);
            }
        }
    }
    distances
}

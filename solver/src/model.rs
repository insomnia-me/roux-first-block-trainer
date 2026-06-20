use serde::{Deserialize, Serialize};
use std::{fmt, str::FromStr};
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Face {
    U,
    D,
    L,
    R,
    F,
    B,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Center {
    White,
    Yellow,
    Green,
    Blue,
    Red,
    Orange,
}

impl Center {
    const ALL: [Self; 6] = [
        Self::White,
        Self::Yellow,
        Self::Green,
        Self::Blue,
        Self::Red,
        Self::Orange,
    ];

    const fn solved_face(self) -> Face {
        match self {
            Self::White => Face::D,
            Self::Yellow => Face::U,
            Self::Green => Face::L,
            Self::Blue => Face::R,
            Self::Red => Face::B,
            Self::Orange => Face::F,
        }
    }

    const fn index(self) -> usize {
        self as usize
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Edge {
    WhiteGreen,
    GreenRed,
    GreenOrange,
}

impl Edge {
    pub const ALL: [Self; 3] = [Self::WhiteGreen, Self::GreenRed, Self::GreenOrange];

    const fn index(self) -> usize {
        self as usize
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Corner {
    WhiteGreenRed,
    WhiteGreenOrange,
}

impl Corner {
    pub const ALL: [Self; 2] = [Self::WhiteGreenRed, Self::WhiteGreenOrange];

    const fn index(self) -> usize {
        self as usize
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum EdgeSlot {
    UF,
    UR,
    UB,
    UL,
    DF,
    DR,
    DB,
    DL,
    FR,
    FL,
    BR,
    BL,
}

impl EdgeSlot {
    pub const ALL: [Self; 12] = [
        Self::UF,
        Self::UR,
        Self::UB,
        Self::UL,
        Self::DF,
        Self::DR,
        Self::DB,
        Self::DL,
        Self::FR,
        Self::FL,
        Self::BR,
        Self::BL,
    ];

    const fn faces(self) -> [Face; 2] {
        match self {
            Self::UF => [Face::U, Face::F],
            Self::UR => [Face::U, Face::R],
            Self::UB => [Face::U, Face::B],
            Self::UL => [Face::U, Face::L],
            Self::DF => [Face::D, Face::F],
            Self::DR => [Face::D, Face::R],
            Self::DB => [Face::D, Face::B],
            Self::DL => [Face::D, Face::L],
            Self::FR => [Face::F, Face::R],
            Self::FL => [Face::F, Face::L],
            Self::BR => [Face::B, Face::R],
            Self::BL => [Face::B, Face::L],
        }
    }

    fn from_faces(a: Face, b: Face) -> Self {
        Self::ALL
            .into_iter()
            .find(|slot| {
                let faces = slot.faces();
                faces.contains(&a) && faces.contains(&b)
            })
            .expect("rotated edge faces must form a slot")
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CornerSlot {
    UFR,
    UBR,
    UBL,
    UFL,
    DFR,
    DBR,
    DBL,
    DFL,
}

impl CornerSlot {
    pub const ALL: [Self; 8] = [
        Self::UFR,
        Self::UBR,
        Self::UBL,
        Self::UFL,
        Self::DFR,
        Self::DBR,
        Self::DBL,
        Self::DFL,
    ];

    const fn faces(self) -> [Face; 3] {
        match self {
            Self::UFR => [Face::U, Face::F, Face::R],
            Self::UBR => [Face::U, Face::R, Face::B],
            Self::UBL => [Face::U, Face::B, Face::L],
            Self::UFL => [Face::U, Face::L, Face::F],
            Self::DFR => [Face::D, Face::R, Face::F],
            Self::DBR => [Face::D, Face::B, Face::R],
            Self::DBL => [Face::D, Face::L, Face::B],
            Self::DFL => [Face::D, Face::F, Face::L],
        }
    }

    fn from_faces(faces: [Face; 3]) -> Self {
        Self::ALL
            .into_iter()
            .find(|slot| {
                let candidate = slot.faces();
                faces.iter().all(|face| candidate.contains(face))
            })
            .expect("rotated corner faces must form a slot")
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct EdgeState {
    pub slot: EdgeSlot,
    pub orientation: u8,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct CornerState {
    pub slot: CornerSlot,
    pub orientation: u8,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct FbState {
    edges: [EdgeState; 3],
    corners: [CornerState; 2],
    centers: [Face; 6],
}

impl FbState {
    pub fn solved() -> Self {
        Self {
            edges: [
                EdgeState {
                    slot: EdgeSlot::DL,
                    orientation: 0,
                },
                EdgeState {
                    slot: EdgeSlot::BL,
                    orientation: 0,
                },
                EdgeState {
                    slot: EdgeSlot::FL,
                    orientation: 0,
                },
            ],
            corners: [
                CornerState {
                    slot: CornerSlot::DBL,
                    orientation: 0,
                },
                CornerState {
                    slot: CornerSlot::DFL,
                    orientation: 0,
                },
            ],
            centers: Center::ALL.map(Center::solved_face),
        }
    }

    pub fn edge_slot(&self, edge: Edge) -> EdgeSlot {
        self.edges[edge.index()].slot
    }

    pub fn edge_orientation(&self, edge: Edge) -> u8 {
        self.edges[edge.index()].orientation
    }

    pub fn corner_slot(&self, corner: Corner) -> CornerSlot {
        self.corners[corner.index()].slot
    }

    pub fn corner_orientation(&self, corner: Corner) -> u8 {
        self.corners[corner.index()].orientation
    }

    pub fn center_at(&self, center: Center) -> Face {
        self.centers[center.index()]
    }

    pub fn from_placements(placements: &[PiecePlacement]) -> Result<Self, ValidationError> {
        let mut edge_values = [None; 3];
        let mut corner_values = [None; 2];
        let mut occupied_edges = Vec::new();
        let mut occupied_corners = Vec::new();

        for placement in placements {
            match *placement {
                PiecePlacement::Edge {
                    piece,
                    slot,
                    orientation,
                } => {
                    if orientation > 1 {
                        return Err(ValidationError::InvalidEdgeOrientation(orientation));
                    }
                    if edge_values[piece.index()].is_some() {
                        return Err(ValidationError::DuplicateEdge(piece));
                    }
                    if occupied_edges.contains(&slot) {
                        return Err(ValidationError::OccupiedEdgeSlot(slot));
                    }
                    occupied_edges.push(slot);
                    edge_values[piece.index()] = Some(EdgeState { slot, orientation });
                }
                PiecePlacement::Corner {
                    piece,
                    slot,
                    orientation,
                } => {
                    if orientation > 2 {
                        return Err(ValidationError::InvalidCornerOrientation(orientation));
                    }
                    if corner_values[piece.index()].is_some() {
                        return Err(ValidationError::DuplicateCorner(piece));
                    }
                    if occupied_corners.contains(&slot) {
                        return Err(ValidationError::OccupiedCornerSlot(slot));
                    }
                    occupied_corners.push(slot);
                    corner_values[piece.index()] = Some(CornerState { slot, orientation });
                }
            }
        }

        for edge in Edge::ALL {
            if edge_values[edge.index()].is_none() {
                return Err(ValidationError::MissingEdge(edge));
            }
        }
        for corner in Corner::ALL {
            if corner_values[corner.index()].is_none() {
                return Err(ValidationError::MissingCorner(corner));
            }
        }

        Ok(Self {
            edges: edge_values.map(Option::unwrap),
            corners: corner_values.map(Option::unwrap),
            centers: Center::ALL.map(Center::solved_face),
        })
    }

    pub fn apply_move(&mut self, mv: Move) {
        for _ in 0..mv.amount() {
            self.apply_quarter(mv.kind());
        }
    }

    fn apply_quarter(&mut self, kind: MoveKind) {
        let transforms = kind.transforms();
        for edge in &mut self.edges {
            for transform in transforms {
                if transform.affects_faces(edge.slot.faces()) {
                    *edge = rotate_edge(*edge, *transform);
                    break;
                }
            }
        }
        for corner in &mut self.corners {
            for transform in transforms {
                if transform.affects_faces(corner.slot.faces()) {
                    *corner = rotate_corner(*corner, *transform);
                    break;
                }
            }
        }
        for center in &mut self.centers {
            for transform in transforms {
                if transform.affects_face(*center) {
                    *center = rotate_face(*center, transform.axis, transform.direction);
                    break;
                }
            }
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum PiecePlacement {
    Edge {
        piece: Edge,
        slot: EdgeSlot,
        orientation: u8,
    },
    Corner {
        piece: Corner,
        slot: CornerSlot,
        orientation: u8,
    },
}

impl PiecePlacement {
    pub const fn edge(piece: Edge, slot: EdgeSlot, orientation: u8) -> Self {
        Self::Edge {
            piece,
            slot,
            orientation,
        }
    }

    pub const fn corner(piece: Corner, slot: CornerSlot, orientation: u8) -> Self {
        Self::Corner {
            piece,
            slot,
            orientation,
        }
    }
}

#[derive(Debug, Error, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ValidationError {
    #[error("missing edge {0:?}")]
    MissingEdge(Edge),
    #[error("missing corner {0:?}")]
    MissingCorner(Corner),
    #[error("edge {0:?} was entered more than once")]
    DuplicateEdge(Edge),
    #[error("corner {0:?} was entered more than once")]
    DuplicateCorner(Corner),
    #[error("edge slot {0:?} is occupied")]
    OccupiedEdgeSlot(EdgeSlot),
    #[error("corner slot {0:?} is occupied")]
    OccupiedCornerSlot(CornerSlot),
    #[error("edge orientation must be 0 or 1, got {0}")]
    InvalidEdgeOrientation(u8),
    #[error("corner orientation must be 0, 1 or 2, got {0}")]
    InvalidCornerOrientation(u8),
}

macro_rules! define_moves {
    ($(($variant:ident, $notation:literal, $kind:ident, $amount:literal)),+ $(,)?) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
        pub enum Move {
            $(#[serde(rename = $notation)] $variant),+
        }

        impl Move {
            pub const ALL: &'static [Self] = &[$(Self::$variant),+];

            pub(crate) const fn kind(self) -> MoveKind {
                match self {
                    $(Self::$variant => MoveKind::$kind),+
                }
            }

            const fn amount(self) -> u8 {
                match self {
                    $(Self::$variant => $amount),+
                }
            }

            pub const fn inverse(self) -> Self {
                match self.amount() {
                    2 => self,
                    1 => Self::from_kind_amount(self.kind(), 3),
                    3 => Self::from_kind_amount(self.kind(), 1),
                    _ => unreachable!(),
                }
            }

            const fn from_kind_amount(kind: MoveKind, amount: u8) -> Self {
                match (kind, amount) {
                    $((MoveKind::$kind, $amount) => Self::$variant),+,
                    _ => unreachable!(),
                }
            }
        }

        impl fmt::Display for Move {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                let text = match self {
                    $(Self::$variant => $notation),+
                };
                f.write_str(text)
            }
        }

        impl FromStr for Move {
            type Err = ParseMoveError;

            fn from_str(value: &str) -> Result<Self, Self::Err> {
                match value {
                    $($notation => Ok(Self::$variant)),+,
                    _ => Err(ParseMoveError(value.to_owned())),
                }
            }
        }
    };
}

define_moves!(
    (U, "U", U, 1),
    (U2, "U2", U, 2),
    (UPrime, "U'", U, 3),
    (D, "D", D, 1),
    (D2, "D2", D, 2),
    (DPrime, "D'", D, 3),
    (L, "L", L, 1),
    (L2, "L2", L, 2),
    (LPrime, "L'", L, 3),
    (R, "R", R, 1),
    (R2, "R2", R, 2),
    (RPrime, "R'", R, 3),
    (F, "F", F, 1),
    (F2, "F2", F, 2),
    (FPrime, "F'", F, 3),
    (B, "B", B, 1),
    (B2, "B2", B, 2),
    (BPrime, "B'", B, 3),
    (M, "M", M, 1),
    (M2, "M2", M, 2),
    (MPrime, "M'", M, 3),
    (E, "E", E, 1),
    (E2, "E2", E, 2),
    (EPrime, "E'", E, 3),
    (S, "S", S, 1),
    (S2, "S2", S, 2),
    (SPrime, "S'", S, 3),
    (UWide, "u", UWide, 1),
    (UWide2, "u2", UWide, 2),
    (UWidePrime, "u'", UWide, 3),
    (DWide, "d", DWide, 1),
    (DWide2, "d2", DWide, 2),
    (DWidePrime, "d'", DWide, 3),
    (LWide, "l", LWide, 1),
    (LWide2, "l2", LWide, 2),
    (LWidePrime, "l'", LWide, 3),
    (RWide, "r", RWide, 1),
    (RWide2, "r2", RWide, 2),
    (RWidePrime, "r'", RWide, 3),
    (FWide, "f", FWide, 1),
    (FWide2, "f2", FWide, 2),
    (FWidePrime, "f'", FWide, 3),
    (BWide, "b", BWide, 1),
    (BWide2, "b2", BWide, 2),
    (BWidePrime, "b'", BWide, 3),
);

impl Move {
    pub const QUARTER_TURNS: &'static [Self] = &[
        Self::U,
        Self::D,
        Self::L,
        Self::R,
        Self::F,
        Self::B,
        Self::M,
        Self::E,
        Self::S,
        Self::UWide,
        Self::DWide,
        Self::LWide,
        Self::RWide,
        Self::FWide,
        Self::BWide,
    ];
}

#[derive(Debug, Error, Clone, PartialEq, Eq)]
#[error("unknown move: {0}")]
pub struct ParseMoveError(String);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum MoveKind {
    U,
    D,
    L,
    R,
    F,
    B,
    M,
    E,
    S,
    UWide,
    DWide,
    LWide,
    RWide,
    FWide,
    BWide,
}

#[derive(Debug, Clone, Copy)]
enum Axis {
    X,
    Y,
    Z,
}

#[derive(Debug, Clone, Copy)]
struct Transform {
    axis: Axis,
    layer: i8,
    direction: i8,
}

impl Transform {
    const fn new(axis: Axis, layer: i8, direction: i8) -> Self {
        Self {
            axis,
            layer,
            direction,
        }
    }

    fn affects_face(self, face: Face) -> bool {
        coordinate(rotate_basis_face(face))[axis_index(self.axis)] == self.layer
    }

    fn affects_faces<const N: usize>(self, faces: [Face; N]) -> bool {
        let mut position = [0_i8; 3];
        for face in faces {
            let vector = coordinate(face);
            for index in 0..3 {
                position[index] += vector[index];
            }
        }
        position[axis_index(self.axis)] == self.layer
    }
}

impl MoveKind {
    fn transforms(self) -> &'static [Transform] {
        const U: [Transform; 1] = [Transform::new(Axis::Y, 1, 1)];
        const D: [Transform; 1] = [Transform::new(Axis::Y, -1, -1)];
        const L: [Transform; 1] = [Transform::new(Axis::X, -1, 1)];
        const R: [Transform; 1] = [Transform::new(Axis::X, 1, -1)];
        const F: [Transform; 1] = [Transform::new(Axis::Z, 1, -1)];
        const B: [Transform; 1] = [Transform::new(Axis::Z, -1, 1)];
        const M: [Transform; 1] = [Transform::new(Axis::X, 0, 1)];
        const E: [Transform; 1] = [Transform::new(Axis::Y, 0, -1)];
        const S: [Transform; 1] = [Transform::new(Axis::Z, 0, -1)];
        const UW: [Transform; 2] = [U[0], Transform::new(Axis::Y, 0, 1)];
        const DW: [Transform; 2] = [D[0], E[0]];
        const LW: [Transform; 2] = [L[0], M[0]];
        const RW: [Transform; 2] = [R[0], Transform::new(Axis::X, 0, -1)];
        const FW: [Transform; 2] = [F[0], S[0]];
        const BW: [Transform; 2] = [B[0], Transform::new(Axis::Z, 0, 1)];
        match self {
            Self::U => &U,
            Self::D => &D,
            Self::L => &L,
            Self::R => &R,
            Self::F => &F,
            Self::B => &B,
            Self::M => &M,
            Self::E => &E,
            Self::S => &S,
            Self::UWide => &UW,
            Self::DWide => &DW,
            Self::LWide => &LW,
            Self::RWide => &RW,
            Self::FWide => &FW,
            Self::BWide => &BW,
        }
    }
}

fn rotate_edge(edge: EdgeState, transform: Transform) -> EdgeState {
    let faces = edge.slot.faces();
    let sticker_faces = if edge.orientation == 0 {
        faces
    } else {
        [faces[1], faces[0]]
    };
    let rotated = sticker_faces.map(|face| rotate_face(face, transform.axis, transform.direction));
    let slot = EdgeSlot::from_faces(rotated[0], rotated[1]);
    let target = slot.faces();
    let orientation = u8::from(rotated != target);
    EdgeState { slot, orientation }
}

pub(crate) fn apply_edge_move(mut edge: EdgeState, mv: Move) -> EdgeState {
    for _ in 0..mv.amount() {
        for transform in mv.kind().transforms() {
            if transform.affects_faces(edge.slot.faces()) {
                edge = rotate_edge(edge, *transform);
                break;
            }
        }
    }
    edge
}

fn rotate_corner(corner: CornerState, transform: Transform) -> CornerState {
    let faces = corner.slot.faces();
    let sticker_faces = match corner.orientation {
        0 => faces,
        1 => [faces[2], faces[0], faces[1]],
        2 => [faces[1], faces[2], faces[0]],
        _ => unreachable!(),
    };
    let rotated = sticker_faces.map(|face| rotate_face(face, transform.axis, transform.direction));
    let slot = CornerSlot::from_faces(rotated);
    let target = slot.faces();
    let orientation = if rotated == target {
        0
    } else if rotated == [target[2], target[0], target[1]] {
        1
    } else if rotated == [target[1], target[2], target[0]] {
        2
    } else {
        unreachable!("corner face order must preserve chirality")
    };
    CornerState { slot, orientation }
}

pub(crate) fn apply_corner_move(mut corner: CornerState, mv: Move) -> CornerState {
    for _ in 0..mv.amount() {
        for transform in mv.kind().transforms() {
            if transform.affects_faces(corner.slot.faces()) {
                corner = rotate_corner(corner, *transform);
                break;
            }
        }
    }
    corner
}

pub(crate) fn apply_center_move(mut face: Face, mv: Move) -> Face {
    for _ in 0..mv.amount() {
        for transform in mv.kind().transforms() {
            if transform.affects_face(face) {
                face = rotate_face(face, transform.axis, transform.direction);
                break;
            }
        }
    }
    face
}

fn axis_index(axis: Axis) -> usize {
    match axis {
        Axis::X => 0,
        Axis::Y => 1,
        Axis::Z => 2,
    }
}

fn coordinate(face: Face) -> [i8; 3] {
    match face {
        Face::U => [0, 1, 0],
        Face::D => [0, -1, 0],
        Face::L => [-1, 0, 0],
        Face::R => [1, 0, 0],
        Face::F => [0, 0, 1],
        Face::B => [0, 0, -1],
    }
}

fn rotate_basis_face(face: Face) -> Face {
    face
}

fn rotate_face(face: Face, axis: Axis, direction: i8) -> Face {
    let [x, y, z] = coordinate(face);
    let rotated = match (axis, direction) {
        (Axis::X, 1) => [x, -z, y],
        (Axis::X, -1) => [x, z, -y],
        (Axis::Y, 1) => [z, y, -x],
        (Axis::Y, -1) => [-z, y, x],
        (Axis::Z, 1) => [-y, x, z],
        (Axis::Z, -1) => [y, -x, z],
        _ => unreachable!(),
    };
    match rotated {
        [0, 1, 0] => Face::U,
        [0, -1, 0] => Face::D,
        [-1, 0, 0] => Face::L,
        [1, 0, 0] => Face::R,
        [0, 0, 1] => Face::F,
        [0, 0, -1] => Face::B,
        _ => unreachable!(),
    }
}

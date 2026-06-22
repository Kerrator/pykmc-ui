export interface FieldMeta {
  label: string;
  description: string;
  unit?: string;
  advanced?: boolean;
}

type SectionMeta = Record<string, FieldMeta>;

export const controlFields: SectionMeta = {
  initial_config: {
    label: "Initial Config",
    description: "Path to initial atomic structure file (ASE-readable: .xyz, .lmp, .lammps-dump)",
  },
  n_steps: {
    label: "Number of Steps",
    description: "Number of KMC simulation steps to run",
  },
  engine: {
    label: "Engine",
    description: "Computational engine (only LAMMPS is supported)",
  },
  n_sessions: {
    label: "MPI Sessions",
    description: "Number of parallel LAMMPS sessions. Needs world_size >= n_sessions + 1 MPI ranks",
  },
  verbosity: {
    label: "Verbosity",
    description: "Logging level (0 = minimal, 1 = normal, 2 = detailed)",
  },
  basin: {
    label: "Basin Exploration",
    description: "Enable basin exploration for time acceleration in metastable state regions",
  },
  active_volume: {
    label: "Active Volume",
    description: "Restrict event search to a spherical active region (for large systems)",
  },
  trajectory_output: {
    label: "Trajectory Output",
    description: "Output path for simulation trajectory (XYZ format)",
    advanced: true,
  },
  reference_table_output: {
    label: "Reference Table Output",
    description: "Path to save discovered event catalog",
    advanced: true,
  },
  reference_table: {
    label: "Reference Table (input)",
    description: "Load existing event catalog from a previous run (for chaining)",
    advanced: true,
  },
  visited_environments: {
    label: "Visited Environments (input)",
    description: "Load visited environments from a previous run",
    advanced: true,
  },
};

export const lammpsFields: SectionMeta = {
  pair_style: {
    label: "Pair Style",
    description: "LAMMPS pair_style command (e.g. eam/alloy, eam, meam)",
  },
  pair_coeff: {
    label: "Pair Coefficients",
    description: "LAMMPS pair_coeff command (e.g. * * Ni.eam Ni)",
  },
  min_style: {
    label: "Minimization Style",
    description: "LAMMPS minimization algorithm",
    advanced: true,
  },
  minimize: {
    label: "Minimize Parameters",
    description: "etol ftol maxiter maxeval for LAMMPS minimize command",
    advanced: true,
  },
  boundary: {
    label: "Boundary",
    description: "LAMMPS boundary conditions (e.g. 'p p p' for periodic). Auto-detected if omitted",
    advanced: true,
  },
};

export const atomicEnvFields: SectionMeta = {
  style: {
    label: "Classification Style",
    description: "Method for classifying atomic environments: CNA, graph hashing, coordination, or hybrid",
  },
  rnei: {
    label: "Neighbor Cutoff (rnei)",
    description: "Radius cutoff for first nearest-neighbor shell",
    unit: "A",
  },
  rcut: {
    label: "Environment Cutoff (rcut)",
    description: "Outer radius cutoff for local environment definition. Defaults to rnei if omitted",
    unit: "A",
  },
  coordination_threshold: {
    label: "Coordination Threshold",
    description: "Atoms with fewer neighbors than this are classified as non-crystal. Required for coordination styles",
  },
  atom_coloring_mode: {
    label: "Atom Coloring",
    description: "'grey' treats all elements identically. 'full' distinguishes element types in classification",
  },
  graph_cutoff: {
    label: "Graph Cutoffs",
    description: "Per-element-pair cutoffs for graph construction (e.g. Ni-Ni:3.0, Ni-Fe:2.7). Requires coloring=full",
    advanced: true,
  },
};

export const eventSearchFields: SectionMeta = {
  style: {
    label: "Search Style",
    description: "Event discovery method (only pARTn is supported)",
  },
  nsearch: {
    label: "Searches per Environment",
    description: "Number of pARTn saddle-point searches per unique atomic environment",
  },
  emax_event: {
    label: "Max Barrier",
    description: "Maximum energy barrier for events added to the catalog",
    unit: "eV",
  },
  emin_event: {
    label: "Min Barrier",
    description: "Minimum forward and backward barrier for catalog events",
    unit: "eV",
  },
};

export const partnFields: SectionMeta = {
  path_artnso: {
    label: "pARTn Library Path",
    description: "Absolute path to the pARTn LAMMPS plugin shared library (.so)",
  },
  forc_thr: {
    label: "Force Threshold",
    description: "Convergence threshold for force norm",
    unit: "eV/A",
  },
  push_mode: {
    label: "Push Mode",
    description: "'rad' = radial from central atom, 'list' = central atom only",
    advanced: true,
  },
  push_step_size: {
    label: "Push Step Size",
    description: "Maximum displacement component size",
    unit: "A",
    advanced: true,
  },
  ninit: {
    label: "Initial Pushes",
    description: "Minimum number of initial pushes before Lanczos",
    advanced: true,
  },
  lanczos_min_size: {
    label: "Lanczos Min Iterations",
    description: "Minimum Lanczos iterations",
    advanced: true,
  },
  lanczos_max_size: {
    label: "Lanczos Max Iterations",
    description: "Maximum Lanczos iterations",
    advanced: true,
  },
  eigval_thr: {
    label: "Eigenvalue Threshold",
    description: "Threshold for starting eigenvector following",
    advanced: true,
  },
  eigen_step_size: {
    label: "Eigenvector Step Size",
    description: "Maximum displacement with eigenvector",
    unit: "A",
    advanced: true,
  },
  nevalf_max: {
    label: "Max Force Evaluations",
    description: "Stop search after this many force evaluations",
    advanced: true,
  },
  dmax: {
    label: "Max Displacement",
    description: "Maximum atomic displacement in LAMMPS fix artn",
    unit: "A",
    advanced: true,
  },
};

export const rateConstantFields: SectionMeta = {
  style: {
    label: "Rate Style",
    description: "Rate computation method. k = k0 * exp(-dE / kB*T)",
  },
  k0: {
    label: "Pre-exponential Factor (k0)",
    description: "Attempt frequency pre-factor",
    unit: "ps^-1",
  },
  T: {
    label: "Temperature",
    description: "Simulation temperature",
    unit: "K",
  },
};

export const psrFields: SectionMeta = {
  style: {
    label: "PSR Style",
    description: "Point set registration method for event reconstruction",
  },
  matching_score_thr: {
    label: "Matching Threshold",
    description: "Maximum PSR matching score (lower = stricter match)",
  },
};

export const iraFields: SectionMeta = {
  kmax_factor: {
    label: "kmax Factor",
    description: "Rotation search space multiplier (> 1.0, larger = broader search)",
  },
  sym_thr: {
    label: "Symmetry Threshold",
    description: "Hausdorff distance threshold for symmetry detection",
    unit: "A",
    advanced: true,
  },
};

export const basinFields: SectionMeta = {
  energy_thr: {
    label: "Energy Threshold",
    description: "Both forward and backward barriers must be below this for transient states",
    unit: "eV",
  },
  strategy: {
    label: "Strategy",
    description: "BFS exploration strategy: serial, wavefront, or parallel variants",
  },
  n_workers: {
    label: "Workers",
    description: "MPI sessions used for parallel basin phases",
  },
  max_states: {
    label: "Max States",
    description: "Hard cap on transient states. Leave empty for unlimited",
    advanced: true,
  },
  fingerprint_coordination_thr: {
    label: "Fingerprint Coordination",
    description: "Atoms-of-interest pre-filter threshold",
    advanced: true,
  },
  fingerprint_tolerance: {
    label: "Fingerprint Tolerance",
    description: "Max element-wise Chebyshev distance for fingerprint matching",
    advanced: true,
  },
};

export const activeVolumeFields: SectionMeta = {
  ract: {
    label: "Active Radius",
    description: "Radius of entire active volume sphere",
    unit: "A",
  },
  rmov: {
    label: "Movable Radius",
    description: "Radius of movable atoms inside active volume",
    unit: "A",
  },
};

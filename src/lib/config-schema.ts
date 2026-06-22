import { z } from "zod";

export const controlSchema = z.object({
  initial_config: z.string().min(1, "Required"),
  n_steps: z.coerce.number().int().positive("Must be > 0"),
  engine: z.literal("lammps"),
  trajectory_output: z.string().default("./trajkmc.xyz"),
  reference_table_output: z.string().default("./reference_table.pickle"),
  visited_environments_output: z.string().default("./visited_environments.pickle"),
  reference_table: z.string().optional(),
  visited_environments: z.string().optional(),
  n_sessions: z.coerce.number().int().min(1).default(7),
  engine_use_rank_0: z.boolean().default(false),
  verbosity: z.coerce.number().int().min(0).max(2).default(1),
  basin: z.boolean().default(false),
  active_volume: z.boolean().default(false),
});

export const lammpsSchema = z.object({
  pair_style: z.string().min(1, "Required"),
  pair_coeff: z.string().min(1, "Required"),
  min_style: z.string().default("cg"),
  minimize: z.string().default("1e-10 1e-12 10000 10000"),
  boundary: z.string().optional(),
});

export const atomicEnvSchema = z.object({
  style: z.enum(["cna", "graph", "cna/graph", "coordination", "coordination/graph"]),
  rnei: z.coerce.number().positive("Must be > 0"),
  rcut: z.coerce.number().positive().optional(),
  neighbors_add: z.coerce.number().int().min(0).default(0),
  coordination_threshold: z.coerce.number().int().positive().optional(),
  atom_coloring_mode: z.enum(["grey", "full"]).default("grey"),
  graph_cutoff: z.string().optional(),
});

export const eventSearchSchema = z.object({
  style: z.literal("partn"),
  nsearch: z.coerce.number().int().positive("Must be > 0"),
  emax_event: z.coerce.number().default(5.0),
  emin_event: z.coerce.number().min(0).default(0.0),
  backward_emin_event: z.coerce.number().min(0).default(0.0),
  energy_asymmetry: z.coerce.number().int().default(5),
  delr_thr: z.coerce.number().positive().default(0.5),
});

export const partnSchema = z.object({
  path_artnso: z.string().min(1, "Required"),
  forc_thr: z.coerce.number().positive().default(0.001),
  push_mode: z.enum(["list", "rad"]).default("rad"),
  push_step_size: z.coerce.number().positive().default(0.4),
  push_dist_thr: z.coerce.number().positive().default(1.0),
  ninit: z.coerce.number().int().min(0).default(2),
  lanczos_min_size: z.coerce.number().int().min(1).default(10),
  lanczos_max_size: z.coerce.number().int().min(1).default(20),
  eigval_thr: z.coerce.number().default(-0.01),
  eigen_step_size: z.coerce.number().positive().default(0.2),
  nsmooth: z.coerce.number().int().min(0).default(3),
  neigen: z.coerce.number().int().min(1).default(1),
  nevalf_max: z.coerce.number().int().min(1).default(9999),
  dmax: z.coerce.number().positive().default(6.0),
});

export const rateConstantSchema = z.object({
  style: z.literal("constant"),
  k0: z.coerce.number().positive().default(10.0),
  T: z.coerce.number().positive("Temperature must be > 0"),
});

export const psrSchema = z.object({
  style: z.literal("ira"),
  matching_score_thr: z.coerce.number().min(0).max(1).default(0.1),
});

export const iraSchema = z.object({
  kmax_factor: z.coerce.number().min(1).default(1.8),
  sym_thr: z.coerce.number().positive().default(0.01),
});

export const basinSchema = z.object({
  energy_thr: z.coerce.number().min(0).default(0.5),
  strategy: z
    .enum(["serial", "wavefront", "parallel_reconstruct", "parallel_explore", "batch_dedup"])
    .default("serial"),
  n_workers: z.coerce.number().int().min(1).default(4),
  max_states: z.coerce.number().int().positive().optional(),
  fingerprint_coordination_thr: z.coerce.number().int().positive().optional(),
  fingerprint_tolerance: z.coerce.number().positive().optional(),
});

export const activeVolumeSchema = z.object({
  ract: z.coerce.number().positive().default(6.0),
  rmov: z.coerce.number().positive().default(4.0),
});

export const dealloyingSchema = z.object({
  coordination_threshold: z.coerce.number().int().positive(),
  rate_constant: z.coerce.number().positive(),
  eligible_types: z.string().optional(),
});

export const pykmcConfigSchema = z.object({
  control: controlSchema,
  lammps: lammpsSchema,
  atomicEnvironment: atomicEnvSchema,
  eventSearch: eventSearchSchema,
  partn: partnSchema,
  rateConstant: rateConstantSchema,
  psr: psrSchema,
  ira: iraSchema,
  basin: basinSchema.optional(),
  activeVolume: activeVolumeSchema.optional(),
  dealloying: dealloyingSchema.optional(),
});

export type PyKMCConfig = z.infer<typeof pykmcConfigSchema>;
export type ControlConfig = z.infer<typeof controlSchema>;
export type LammpsConfig = z.infer<typeof lammpsSchema>;
export type AtomicEnvConfig = z.infer<typeof atomicEnvSchema>;
export type EventSearchConfig = z.infer<typeof eventSearchSchema>;
export type PartnConfig = z.infer<typeof partnSchema>;
export type RateConstantConfig = z.infer<typeof rateConstantSchema>;
export type PSRConfig = z.infer<typeof psrSchema>;
export type IRAConfig = z.infer<typeof iraSchema>;
export type BasinConfig = z.infer<typeof basinSchema>;
export type ActiveVolumeConfig = z.infer<typeof activeVolumeSchema>;

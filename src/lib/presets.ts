export interface Preset {
  name: string;
  description: string;
  tags: string[];
  config: Record<string, Record<string, string | number | boolean>>;
}

export const presets: Preset[] = [
  {
    name: "Ni FCC Monovacancy",
    description: "2047-atom Ni FCC bulk with a single vacancy. CNA/graph classification, EAM potential, T=300K.",
    tags: ["Ni", "FCC", "vacancy", "bulk"],
    config: {
      control: {
        initial_config: "./initial_config.xyz",
        n_steps: 100,
        engine: "lammps",
        verbosity: 2,
        n_sessions: 7,
        engine_use_rank_0: false,
        basin: false,
        active_volume: false,
      },
      lammps: {
        pair_style: "eam/alloy",
        pair_coeff: "* * ./Ni_v6_2.0_LKBeland2016.eam Ni",
        min_style: "cg",
        minimize: "1e-10 1e-12 10000 10000",
      },
      atomicEnvironment: {
        style: "cna/graph",
        rnei: 3.0,
        rcut: 6.5,
        atom_coloring_mode: "grey",
      },
      eventSearch: {
        style: "partn",
        nsearch: 20,
        emax_event: 5.0,
        emin_event: 0.0,
      },
      partn: {
        path_artnso: "/path/to/artn-plugin/lib/libartn-lmp.so",
        forc_thr: 0.001,
      },
      rateConstant: {
        style: "constant",
        k0: 10.0,
        T: 300.0,
      },
      psr: {
        style: "ira",
        matching_score_thr: 0.4,
      },
      ira: {
        kmax_factor: 2.0,
      },
    },
  },
  {
    name: "Cu FCC SIA (Basin)",
    description: "4000-atom Cu FCC with self-interstitial atom. Basin exploration enabled with wavefront strategy.",
    tags: ["Cu", "FCC", "SIA", "basin"],
    config: {
      control: {
        initial_config: "./cu_fcc_defects.xyz",
        n_steps: 100,
        engine: "lammps",
        verbosity: 1,
        n_sessions: 7,
        engine_use_rank_0: false,
        basin: true,
        active_volume: false,
      },
      lammps: {
        pair_style: "eam/alloy",
        pair_coeff: "* * ./Cu01.eam.alloy Cu",
        min_style: "cg",
        minimize: "1e-10 1e-12 10000 10000",
      },
      atomicEnvironment: {
        style: "cna/graph",
        rnei: 2.9,
        rcut: 6.5,
        atom_coloring_mode: "full",
      },
      eventSearch: {
        style: "partn",
        nsearch: 10,
        emin_event: 0.0,
      },
      partn: {
        path_artnso: "/path/to/artn-plugin/lib/libartn-lmp.so",
        forc_thr: 0.001,
      },
      rateConstant: {
        style: "constant",
        k0: 10.0,
        T: 300.0,
      },
      psr: {
        style: "ira",
        matching_score_thr: 0.4,
      },
      ira: {
        kmax_factor: 2.0,
      },
      basin: {
        energy_thr: 0.5,
        strategy: "wavefront",
        n_workers: 4,
        max_states: 16,
      },
    },
  },
  {
    name: "Ni(100) Slab + Vacancy",
    description: "Ni(100) surface slab with surface vacancy. Coordination/graph classification for surface sites.",
    tags: ["Ni", "slab", "surface", "vacancy", "coordination"],
    config: {
      control: {
        initial_config: "./initial_config.xyz",
        n_steps: 2000,
        engine: "lammps",
        verbosity: 2,
        n_sessions: 7,
        engine_use_rank_0: false,
        basin: false,
        active_volume: false,
      },
      lammps: {
        pair_style: "eam/alloy",
        pair_coeff: "* * ./NiAlH_jea.eam Ni",
        min_style: "cg",
        minimize: "1e-10 1e-12 10000 10000",
      },
      atomicEnvironment: {
        style: "coordination/graph",
        rnei: 3.0,
        rcut: 8.5,
        coordination_threshold: 8,
        atom_coloring_mode: "grey",
      },
      eventSearch: {
        style: "partn",
        nsearch: 20,
        emax_event: 5.0,
        emin_event: 0.0,
      },
      partn: {
        path_artnso: "/path/to/artn-plugin/lib/libartn-lmp.so",
      },
      rateConstant: {
        style: "constant",
        k0: 10.0,
        T: 300.0,
      },
      psr: {
        style: "ira",
        matching_score_thr: 0.4,
      },
      ira: {
        kmax_factor: 2.0,
      },
    },
  },
  {
    name: "NiFe Alloy Slab",
    description: "Binary NiFe alloy slab with full element-aware coloring. For multi-component surface simulations.",
    tags: ["Ni", "Fe", "alloy", "slab", "multi-element"],
    config: {
      control: {
        initial_config: "./initial_config.xyz",
        n_steps: 2000,
        engine: "lammps",
        verbosity: 2,
        n_sessions: 7,
        engine_use_rank_0: false,
        basin: false,
        active_volume: false,
      },
      lammps: {
        pair_style: "eam/alloy",
        pair_coeff: "* * ./FeNiCr_EDDE_V2.eam Ni Fe",
        min_style: "cg",
        minimize: "1e-10 1e-12 10000 10000",
      },
      atomicEnvironment: {
        style: "coordination/graph",
        rnei: 3.0,
        rcut: 8.5,
        coordination_threshold: 8,
        atom_coloring_mode: "full",
      },
      eventSearch: {
        style: "partn",
        nsearch: 20,
        emax_event: 5.0,
        emin_event: 0.0,
      },
      partn: {
        path_artnso: "/path/to/artn-plugin/lib/libartn-lmp.so",
      },
      rateConstant: {
        style: "constant",
        k0: 10.0,
        T: 300.0,
      },
      psr: {
        style: "ira",
        matching_score_thr: 0.4,
      },
      ira: {
        kmax_factor: 2.0,
      },
    },
  },
  {
    name: "Blank (Defaults)",
    description: "Start from scratch with pyKMC default values. Fill in your own parameters.",
    tags: ["blank", "custom"],
    config: {
      control: {
        initial_config: "./initial_config.xyz",
        n_steps: 100,
        engine: "lammps",
        verbosity: 1,
        n_sessions: 7,
        engine_use_rank_0: false,
        basin: false,
        active_volume: false,
      },
      lammps: {
        pair_style: "eam/alloy",
        pair_coeff: "* * ./potential.eam Ni",
        min_style: "cg",
        minimize: "1e-10 1e-12 10000 10000",
      },
      atomicEnvironment: {
        style: "cna/graph",
        rnei: 3.0,
        rcut: 6.5,
        atom_coloring_mode: "grey",
      },
      eventSearch: {
        style: "partn",
        nsearch: 20,
        emax_event: 5.0,
        emin_event: 0.0,
      },
      partn: {
        path_artnso: "/path/to/artn-plugin/lib/libartn-lmp.so",
        forc_thr: 0.001,
      },
      rateConstant: {
        style: "constant",
        k0: 10.0,
        T: 300.0,
      },
      psr: {
        style: "ira",
        matching_score_thr: 0.4,
      },
      ira: {
        kmax_factor: 2.0,
      },
    },
  },
];

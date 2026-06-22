"use client";

import { useState, useMemo, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SectionWrapper } from "@/components/config-form/SectionWrapper";
import { PresetSelector } from "@/components/PresetSelector";
import { IniPreview } from "@/components/IniPreview";
import { LaunchPanel } from "@/components/LaunchPanel";
import { SimulationMonitor } from "@/components/SimulationMonitor";
import { generateIni } from "@/lib/ini-generator";
import type { Preset } from "@/lib/presets";
import type { SimulationInfo } from "@/lib/api";
import {
  controlFields,
  lammpsFields,
  atomicEnvFields,
  eventSearchFields,
  partnFields,
  rateConstantFields,
  psrFields,
  iraFields,
  basinFields,
  activeVolumeFields,
} from "@/lib/field-metadata";
import {
  Atom,
  Zap,
  Search,
  Thermometer,
  Puzzle,
  RotateCw,
  Waves,
  Target,
} from "lucide-react";

type ConfigData = Record<
  string,
  Record<string, string | number | boolean | undefined>
>;

const DEFAULT_CONFIG: ConfigData = {
  control: {
    initial_config: "./initial_config.xyz",
    n_steps: 100,
    engine: "lammps",
    n_sessions: 7,
    engine_use_rank_0: false,
    verbosity: 1,
    basin: false,
    active_volume: false,
    trajectory_output: "./trajkmc.xyz",
    reference_table_output: "./reference_table.pickle",
    visited_environments_output: "./visited_environments.pickle",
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
    push_mode: "rad",
    push_step_size: 0.4,
    ninit: 2,
    lanczos_min_size: 10,
    lanczos_max_size: 20,
    eigval_thr: -0.01,
    eigen_step_size: 0.2,
    nevalf_max: 9999,
    dmax: 6.0,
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
    sym_thr: 0.01,
  },
  basin: {
    energy_thr: 0.5,
    strategy: "serial",
    n_workers: 4,
  },
  activeVolume: {
    ract: 20.0,
    rmov: 14.0,
  },
};

const TAB_CONFIG = [
  { id: "control", label: "Control", icon: Zap },
  { id: "lammps", label: "LAMMPS", icon: Atom },
  { id: "atomicEnv", label: "Environment", icon: Search },
  { id: "eventSearch", label: "Event Search", icon: Puzzle },
  { id: "partn", label: "pARTn", icon: RotateCw },
  { id: "rate", label: "Rates", icon: Thermometer },
  { id: "psrIra", label: "PSR / IRA", icon: Target },
  { id: "basin", label: "Basin", icon: Waves },
] as const;

export default function Home() {
  const [config, setConfig] = useState<ConfigData>(DEFAULT_CONFIG);
  const [activePreset, setActivePreset] = useState<string | null>(
    "Blank (Defaults)"
  );
  const [activeTab, setActiveTab] = useState("control");

  const updateField = useCallback(
    (section: string, field: string, value: string | number | boolean) => {
      setConfig((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      }));
      setActivePreset(null);
    },
    []
  );

  const handlePresetSelect = useCallback((preset: Preset) => {
    const newConfig: ConfigData = {};
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      newConfig[key] = { ...DEFAULT_CONFIG[key], ...(preset.config[key] || {}) };
    }
    setConfig(newConfig);
    setActivePreset(preset.name);
  }, []);

  const ini = useMemo(() => generateIni(config), [config]);
  const [activeSim, setActiveSim] = useState<SimulationInfo | null>(null);

  const basinEnabled = config.control?.basin === true;
  const activeVolumeEnabled = config.control?.active_volume === true;
  const mpiRanks = ((config.control?.n_sessions as number) || 7) + 1;
  const coordStyleSelected = String(
    config.atomicEnvironment?.style || ""
  ).includes("coordination");

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Atom className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold tracking-tight">pyKMC</h1>
            </div>
            <Badge variant="outline" className="text-xs">
              Configuration Builder
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              MPI ranks:{" "}
              <strong className="text-foreground">{mpiRanks}</strong>
            </span>
            <code className="bg-muted px-2 py-0.5 rounded text-[11px]">
              mpirun -n {mpiRanks} python -m pykmc -in input.ini
            </code>
            <LaunchPanel
              ini={ini}
              defaultRanks={mpiRanks}
              onLaunched={(sim) => setActiveSim(sim)}
            />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Form */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Simulation Monitor (when active) */}
          {activeSim ? (
            <SimulationMonitor
              simulation={activeSim}
              onBack={() => setActiveSim(null)}
            />
          ) : (
          <>
          {/* Preset Selector */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold mb-3">Start from a preset</h2>
            <PresetSelector
              onSelect={handlePresetSelect}
              activePreset={activePreset}
            />
          </div>

          <Separator className="mb-6" />

          {/* Tabbed Config Sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="!flex !w-full !h-10 mb-4">
              {TAB_CONFIG.map(({ id, label, icon: Icon }) => {
                const isDisabled = id === "basin" && !basinEnabled;
                return (
                  <TabsTrigger
                    key={id}
                    value={id}
                    disabled={isDisabled}
                    className="text-xs gap-1 !h-8 flex-1"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <Card>
              <TabsContent value="control" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">
                    Simulation Control
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="Control"
                    description="Core simulation parameters: structure file, number of steps, parallelism, and optional features."
                    fields={controlFields}
                    values={config.control || {}}
                    onChange={(f, v) => updateField("control", f, v)}
                    fieldTypes={{
                      n_steps: "number",
                      n_sessions: "number",
                      verbosity: "select",
                      engine: "select",
                      basin: "boolean",
                      active_volume: "boolean",
                      engine_use_rank_0: "boolean",
                    }}
                    fieldOptions={{
                      engine: ["lammps"],
                      verbosity: ["0", "1", "2"],
                    }}
                  />
                  {activeVolumeEnabled && (
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="text-sm font-semibold mb-2">
                        Active Volume
                      </h4>
                      <SectionWrapper
                        title="Active Volume"
                        description="Restrict event search to a spherical region around the defect."
                        fields={activeVolumeFields}
                        values={config.activeVolume || {}}
                        onChange={(f, v) => updateField("activeVolume", f, v)}
                        fieldTypes={{ ract: "number", rmov: "number" }}
                      />
                    </div>
                  )}
                </CardContent>
              </TabsContent>

              <TabsContent value="lammps" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">LAMMPS Engine</CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="LAMMPS"
                    description="Energy/force engine configuration: interatomic potential and minimization settings."
                    fields={lammpsFields}
                    values={config.lammps || {}}
                    onChange={(f, v) => updateField("lammps", f, v)}
                  />
                </CardContent>
              </TabsContent>

              <TabsContent value="atomicEnv" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">
                    Atomic Environment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="Atomic Environment"
                    description="How atoms are classified into environment types for event cataloging."
                    fields={atomicEnvFields}
                    values={config.atomicEnvironment || {}}
                    onChange={(f, v) => updateField("atomicEnvironment", f, v)}
                    fieldTypes={{
                      style: "select",
                      rnei: "number",
                      rcut: "number",
                      coordination_threshold: "number",
                      atom_coloring_mode: "select",
                    }}
                    fieldOptions={{
                      style: [
                        "cna",
                        "graph",
                        "cna/graph",
                        "coordination",
                        "coordination/graph",
                      ],
                      atom_coloring_mode: ["grey", "full"],
                    }}
                  />
                  {coordStyleSelected &&
                    !config.atomicEnvironment?.coordination_threshold && (
                      <p className="text-xs text-destructive mt-2">
                        coordination_threshold is required when using
                        coordination-based styles
                      </p>
                    )}
                </CardContent>
              </TabsContent>

              <TabsContent value="eventSearch" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">Event Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="Event Search"
                    description="How many saddle-point searches to perform per environment and energy filtering."
                    fields={eventSearchFields}
                    values={config.eventSearch || {}}
                    onChange={(f, v) => updateField("eventSearch", f, v)}
                    fieldTypes={{
                      style: "select",
                      nsearch: "number",
                      emax_event: "number",
                      emin_event: "number",
                      backward_emin_event: "number",
                      energy_asymmetry: "number",
                      delr_thr: "number",
                    }}
                    fieldOptions={{ style: ["partn"] }}
                  />
                </CardContent>
              </TabsContent>

              <TabsContent value="partn" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">
                    pARTn (Saddle Point Search)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="pARTn"
                    description="Parameters for the Activation-Relaxation Technique saddle-point search algorithm."
                    fields={partnFields}
                    values={config.partn || {}}
                    onChange={(f, v) => updateField("partn", f, v)}
                    fieldTypes={{
                      forc_thr: "number",
                      push_mode: "select",
                      push_step_size: "number",
                      push_dist_thr: "number",
                      ninit: "number",
                      lanczos_min_size: "number",
                      lanczos_max_size: "number",
                      eigval_thr: "number",
                      eigen_step_size: "number",
                      nevalf_max: "number",
                      dmax: "number",
                    }}
                    fieldOptions={{ push_mode: ["rad", "list"] }}
                  />
                </CardContent>
              </TabsContent>

              <TabsContent value="rate" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">Rate Constant</CardTitle>
                </CardHeader>
                <CardContent>
                  <SectionWrapper
                    title="Rate Constant"
                    description="Transition rate computation: k = k0 * exp(-dE / kB*T). Arrhenius with pre-exponential factor."
                    fields={rateConstantFields}
                    values={config.rateConstant || {}}
                    onChange={(f, v) => updateField("rateConstant", f, v)}
                    fieldTypes={{
                      style: "select",
                      k0: "number",
                      T: "number",
                    }}
                    fieldOptions={{ style: ["constant"] }}
                  />
                </CardContent>
              </TabsContent>

              <TabsContent value="psrIra" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">
                    Point Set Registration / IRA
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <SectionWrapper
                      title="PSR"
                      description="Point set registration for event reconstruction across similar environments."
                      fields={psrFields}
                      values={config.psr || {}}
                      onChange={(f, v) => updateField("psr", f, v)}
                      fieldTypes={{
                        style: "select",
                        matching_score_thr: "number",
                      }}
                      fieldOptions={{ style: ["ira"] }}
                    />
                    <Separator />
                    <SectionWrapper
                      title="IRA"
                      description="Iterative Rotations & Assignments algorithm parameters."
                      fields={iraFields}
                      values={config.ira || {}}
                      onChange={(f, v) => updateField("ira", f, v)}
                      fieldTypes={{
                        kmax_factor: "number",
                        sym_thr: "number",
                      }}
                    />
                  </div>
                </CardContent>
              </TabsContent>

              <TabsContent value="basin" className="mt-0">
                <CardHeader>
                  <CardTitle className="text-base">
                    Basin Exploration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!basinEnabled ? (
                    <p className="text-sm text-muted-foreground">
                      Enable &quot;Basin Exploration&quot; in the Control tab to
                      configure basin parameters.
                    </p>
                  ) : (
                    <SectionWrapper
                      title="Basin"
                      description="Time acceleration by detecting and bridging metastable state regions. Low-barrier transitions are replaced by super-events."
                      fields={basinFields}
                      values={config.basin || {}}
                      onChange={(f, v) => updateField("basin", f, v)}
                      fieldTypes={{
                        energy_thr: "number",
                        strategy: "select",
                        n_workers: "number",
                        max_states: "number",
                        fingerprint_coordination_thr: "number",
                        fingerprint_tolerance: "number",
                      }}
                      fieldOptions={{
                        strategy: [
                          "serial",
                          "wavefront",
                          "parallel_reconstruct",
                          "parallel_explore",
                          "batch_dedup",
                        ],
                      }}
                    />
                  )}
                </CardContent>
              </TabsContent>
            </Card>
          </Tabs>
          </>
          )}
        </div>

        {/* INI Preview Sidebar */}
        <div className="w-[340px] min-w-[340px] border-l bg-muted/30 flex flex-col">
          <IniPreview ini={ini} />
        </div>
      </div>
    </div>
  );
}

type ConfigValue = string | number | boolean | undefined;
type ConfigSection = Record<string, ConfigValue>;
type ConfigData = Record<string, ConfigSection>;

const SECTION_MAP: Record<string, string> = {
  control: "Control",
  lammps: "Lammps",
  atomicEnvironment: "AtomicEnvironment",
  eventSearch: "EventSearch",
  partn: "pARTn",
  rateConstant: "RateConstant",
  psr: "PSR",
  ira: "IRA",
  basin: "BASIN",
  activeVolume: "ActiveVolume",
  dealloying: "Dealloying",
};

const SECTION_ORDER = [
  "control",
  "lammps",
  "atomicEnvironment",
  "eventSearch",
  "partn",
  "rateConstant",
  "psr",
  "ira",
  "basin",
  "activeVolume",
  "dealloying",
];

export function generateIni(config: ConfigData): string {
  const lines: string[] = [];

  for (const key of SECTION_ORDER) {
    const section = config[key];
    if (!section) continue;

    // Skip optional sections when not enabled
    if (key === "basin" && !config.control?.basin) continue;
    if (key === "activeVolume" && !config.control?.active_volume) continue;
    if (key === "dealloying" && !section.coordination_threshold) continue;

    const sectionName = SECTION_MAP[key] || key;
    lines.push(`[${sectionName}]`);

    for (const [field, value] of Object.entries(section)) {
      if (value === undefined || value === "") continue;
      const formatted = typeof value === "boolean" ? (value ? "True" : "False") : String(value);
      lines.push(`${field} = ${formatted}`);
    }

    lines.push("");
  }

  return lines.join("\n");
}

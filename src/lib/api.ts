const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8001/api";

export interface SimulationInfo {
  sim_id: string;
  status: "pending" | "running" | "completed" | "failed" | "stopped";
  workspace: string;
  mpi_ranks: number;
  started_at: number;
  finished_at: number;
  log_line_count: number;
}

export interface ValidateResponse {
  valid: boolean;
  errors: string[];
}

export interface LogBatch {
  lines: string[];
  total: number;
  status: string;
}

export async function validateConfig(iniContent: string): Promise<ValidateResponse> {
  const res = await fetch(`${API_BASE}/config/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ini_content: iniContent }),
  });
  return res.json();
}

export async function launchSimulation(
  iniContent: string,
  mpiRanks: number,
  workspaceId?: string
): Promise<SimulationInfo> {
  const res = await fetch(`${API_BASE}/simulate/local`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ini_content: iniContent,
      mpi_ranks: mpiRanks,
      workspace_id: workspaceId,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listSimulations(): Promise<SimulationInfo[]> {
  const res = await fetch(`${API_BASE}/simulate/list`);
  return res.json();
}

export async function getSimStatus(simId: string): Promise<SimulationInfo> {
  const res = await fetch(`${API_BASE}/simulate/${simId}/status`);
  return res.json();
}

export async function getLogBatch(simId: string, fromLine: number = 0): Promise<LogBatch> {
  const res = await fetch(`${API_BASE}/simulate/${simId}/logs/batch?from_line=${fromLine}`);
  return res.json();
}

export async function stopSimulation(simId: string): Promise<void> {
  await fetch(`${API_BASE}/simulate/${simId}/stop`, { method: "POST" });
}

export async function getOutputFile(simId: string, filename: string): Promise<string> {
  const res = await fetch(`${API_BASE}/simulate/${simId}/output/${filename}`);
  const data = await res.json();
  return data.content;
}

export function healthCheck(): Promise<boolean> {
  return fetch(`${API_BASE}/health`)
    .then((r) => r.ok)
    .catch(() => false);
}

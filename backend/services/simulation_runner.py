"""Simulation runner — manages local pyKMC processes."""

from __future__ import annotations

import os
import signal
import subprocess
import time
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from threading import Thread


class SimStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    STOPPED = "stopped"


@dataclass
class Simulation:
    sim_id: str
    workspace: Path
    mpi_ranks: int
    status: SimStatus = SimStatus.PENDING
    process: subprocess.Popen | None = None
    started_at: float = 0.0
    finished_at: float = 0.0
    log_lines: list[str] = field(default_factory=list)
    error_output: str = ""


# Both are configurable via the environment so the backend is portable.
#   PYKMC_MPIRUN          path to the mpirun launcher (defaults to the one on PATH)
#   PYKMC_VENV_ACTIVATE   optional shell snippet sourced before launching pyKMC,
#                         e.g. "source /path/to/pykmc_env/bin/activate".
#                         Leave unset to use the ambient environment.
MPIRUN = os.environ.get("PYKMC_MPIRUN", "mpirun")
VENV_ACTIVATE = os.environ.get("PYKMC_VENV_ACTIVATE", "")

_simulations: dict[str, Simulation] = {}


def get_simulation(sim_id: str) -> Simulation | None:
    return _simulations.get(sim_id)


def list_simulations() -> list[dict]:
    results = []
    for sim in _simulations.values():
        results.append(
            {
                "sim_id": sim.sim_id,
                "status": sim.status.value,
                "workspace": str(sim.workspace),
                "mpi_ranks": sim.mpi_ranks,
                "started_at": sim.started_at,
                "finished_at": sim.finished_at,
                "log_line_count": len(sim.log_lines),
            }
        )
    return results


def _tail_output(sim: Simulation) -> None:
    """Background thread: read process stdout line by line."""
    assert sim.process is not None
    assert sim.process.stdout is not None
    for raw_line in sim.process.stdout:
        line = raw_line.decode("utf-8", errors="replace").rstrip("\n")
        sim.log_lines.append(line)

    sim.process.wait()
    if sim.process.returncode == 0:
        sim.status = SimStatus.COMPLETED
    elif sim.status == SimStatus.RUNNING:
        sim.status = SimStatus.FAILED
        if sim.process.stderr:
            sim.error_output = sim.process.stderr.read().decode(
                "utf-8", errors="replace"
            )
    sim.finished_at = time.time()


def launch_simulation(
    sim_id: str,
    workspace: Path,
    ini_content: str,
    mpi_ranks: int = 8,
) -> Simulation:
    """Write INI file and launch mpirun in the workspace."""
    workspace.mkdir(parents=True, exist_ok=True)

    ini_path = workspace / "input.in"
    ini_path.write_text(ini_content)

    sim = Simulation(
        sim_id=sim_id,
        workspace=workspace,
        mpi_ranks=mpi_ranks,
    )
    _simulations[sim_id] = sim

    activate = f"{VENV_ACTIVATE} && " if VENV_ACTIVATE else ""
    cmd = (
        f"{activate}"
        f"cd {workspace} && "
        f"{MPIRUN} -n {mpi_ranks} python -m pykmc -in input.in"
    )

    sim.process = subprocess.Popen(
        ["bash", "-c", cmd],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        cwd=str(workspace),
        env={**os.environ, "PYTHONUNBUFFERED": "1"},
        preexec_fn=os.setsid,
    )
    sim.status = SimStatus.RUNNING
    sim.started_at = time.time()

    reader = Thread(target=_tail_output, args=(sim,), daemon=True)
    reader.start()

    return sim


def stop_simulation(sim_id: str) -> bool:
    """Send SIGTERM to the simulation process group."""
    sim = _simulations.get(sim_id)
    if not sim or not sim.process:
        return False
    if sim.status != SimStatus.RUNNING:
        return False

    try:
        os.killpg(os.getpgid(sim.process.pid), signal.SIGTERM)
        sim.status = SimStatus.STOPPED
        sim.finished_at = time.time()
        return True
    except ProcessLookupError:
        return False

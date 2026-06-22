"""Simulation launch and monitoring endpoints."""

from __future__ import annotations

import asyncio
import uuid
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from backend.services.simulation_runner import (
    get_simulation,
    launch_simulation,
    list_simulations,
    stop_simulation,
    SimStatus,
)

router = APIRouter()

WORKSPACE_ROOT = Path.home() / ".pykmc-ui" / "workspaces"


class LaunchRequest(BaseModel):
    ini_content: str
    mpi_ranks: int = 8
    workspace_id: str | None = None


class SimulationInfo(BaseModel):
    sim_id: str
    status: str
    workspace: str
    mpi_ranks: int
    started_at: float
    finished_at: float
    log_line_count: int


@router.post("/local", response_model=SimulationInfo)
async def launch_local(req: LaunchRequest) -> SimulationInfo:
    """Launch a local pyKMC simulation."""
    workspace_id = req.workspace_id or str(uuid.uuid4())[:8]
    workspace = WORKSPACE_ROOT / workspace_id

    sim_id = f"{workspace_id}-{uuid.uuid4().hex[:6]}"

    sim = launch_simulation(
        sim_id=sim_id,
        workspace=workspace,
        ini_content=req.ini_content,
        mpi_ranks=req.mpi_ranks,
    )

    return SimulationInfo(
        sim_id=sim.sim_id,
        status=sim.status.value,
        workspace=str(sim.workspace),
        mpi_ranks=sim.mpi_ranks,
        started_at=sim.started_at,
        finished_at=sim.finished_at,
        log_line_count=len(sim.log_lines),
    )


@router.get("/list", response_model=list[SimulationInfo])
async def list_sims() -> list[dict[str, Any]]:
    """List all simulations."""
    return list_simulations()


@router.get("/{sim_id}/status", response_model=SimulationInfo)
async def get_status(sim_id: str) -> SimulationInfo:
    """Get simulation status."""
    sim = get_simulation(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return SimulationInfo(
        sim_id=sim.sim_id,
        status=sim.status.value,
        workspace=str(sim.workspace),
        mpi_ranks=sim.mpi_ranks,
        started_at=sim.started_at,
        finished_at=sim.finished_at,
        log_line_count=len(sim.log_lines),
    )


@router.get("/{sim_id}/logs")
async def stream_logs(sim_id: str, from_line: int = 0) -> StreamingResponse:
    """Stream simulation logs as Server-Sent Events."""
    sim = get_simulation(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")

    async def event_stream():
        cursor = from_line
        while True:
            if cursor < len(sim.log_lines):
                batch = sim.log_lines[cursor:]
                cursor = len(sim.log_lines)
                for line in batch:
                    yield f"data: {line}\n\n"
            elif sim.status not in (SimStatus.RUNNING, SimStatus.PENDING):
                yield f"event: done\ndata: {sim.status.value}\n\n"
                break
            else:
                await asyncio.sleep(0.5)

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@router.get("/{sim_id}/logs/batch")
async def get_logs_batch(sim_id: str, from_line: int = 0) -> dict[str, Any]:
    """Get log lines as a JSON batch (polling alternative to SSE)."""
    sim = get_simulation(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")

    lines = sim.log_lines[from_line:]
    return {
        "lines": lines,
        "total": len(sim.log_lines),
        "status": sim.status.value,
    }


@router.post("/{sim_id}/stop")
async def stop_sim(sim_id: str) -> dict[str, str]:
    """Stop a running simulation."""
    if stop_simulation(sim_id):
        return {"status": "stopped"}
    raise HTTPException(status_code=400, detail="Cannot stop simulation")


@router.get("/{sim_id}/output/{filename}")
async def get_output_file(sim_id: str, filename: str) -> dict[str, str]:
    """Read a specific output file from the simulation workspace."""
    sim = get_simulation(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")

    allowed = {"pykmc.out", "pykmc.log", "pykmc.events", "pykmc.info"}
    if filename not in allowed:
        raise HTTPException(status_code=400, detail=f"Not allowed. Use one of: {allowed}")

    path = sim.workspace / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"{filename} not yet created")

    return {"content": path.read_text(errors="replace")}

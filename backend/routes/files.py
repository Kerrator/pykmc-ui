"""File upload and management endpoints."""

from __future__ import annotations

import shutil
from pathlib import Path

from fastapi import APIRouter, UploadFile, HTTPException

router = APIRouter()

WORKSPACE_ROOT = Path.home() / ".pykmc-ui" / "workspaces"


def get_workspace(workspace_id: str) -> Path:
    ws = WORKSPACE_ROOT / workspace_id
    ws.mkdir(parents=True, exist_ok=True)
    return ws


@router.post("/upload/{workspace_id}")
async def upload_file(workspace_id: str, file: UploadFile) -> dict[str, str]:
    """Upload a file (.xyz, .eam, .pickle, etc.) to a workspace."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ws = get_workspace(workspace_id)
    dest = ws / file.filename

    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    return {"path": str(dest), "filename": file.filename, "workspace": workspace_id}


@router.get("/list/{workspace_id}")
async def list_files(workspace_id: str) -> dict[str, list[dict[str, str | int]]]:
    """List all files in a workspace."""
    ws = get_workspace(workspace_id)
    files = []
    for p in sorted(ws.iterdir()):
        if p.is_file():
            files.append(
                {
                    "name": p.name,
                    "path": str(p),
                    "size": p.stat().st_size,
                }
            )
    return {"files": files}


@router.delete("/delete/{workspace_id}/{filename}")
async def delete_file(workspace_id: str, filename: str) -> dict[str, str]:
    """Delete a file from a workspace."""
    ws = get_workspace(workspace_id)
    target = ws / filename
    if not target.exists():
        raise HTTPException(status_code=404, detail="File not found")
    target.unlink()
    return {"deleted": filename}

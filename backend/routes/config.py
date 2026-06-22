"""Config validation and INI generation endpoints."""

from __future__ import annotations

import os
import sys
import tempfile
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

# Make pyKMC's Config model importable for config validation. If pyKMC is not
# already on PYTHONPATH, set PYKMC_ROOT to point at its source tree.
_pykmc_root = os.environ.get("PYKMC_ROOT")
if _pykmc_root and _pykmc_root not in sys.path:
    sys.path.insert(0, _pykmc_root)


class ValidateRequest(BaseModel):
    ini_content: str


class ValidateResponse(BaseModel):
    valid: bool
    errors: list[str]


@router.post("/validate", response_model=ValidateResponse)
async def validate_config(req: ValidateRequest) -> ValidateResponse:
    """Validate an INI config string using pyKMC's Pydantic models."""
    try:
        from pykmc.config import Config

        with tempfile.NamedTemporaryFile(
            mode="w", suffix=".ini", delete=False
        ) as f:
            f.write(req.ini_content)
            f.flush()
            Config.from_ini_file(f.name)

        return ValidateResponse(valid=True, errors=[])
    except Exception as e:
        error_msg = str(e)
        # Parse Pydantic validation errors into a list
        errors = [line.strip() for line in error_msg.split("\n") if line.strip()]
        return ValidateResponse(valid=False, errors=errors)


class GenerateRequest(BaseModel):
    config: dict[str, dict[str, Any]]


SECTION_MAP = {
    "control": "Control",
    "lammps": "Lammps",
    "atomicEnvironment": "AtomicEnvironment",
    "eventSearch": "EventSearch",
    "partn": "pARTn",
    "rateConstant": "RateConstant",
    "psr": "PSR",
    "ira": "IRA",
    "basin": "BASIN",
    "activeVolume": "ActiveVolume",
    "dealloying": "Dealloying",
}

SECTION_ORDER = [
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
]


@router.post("/generate")
async def generate_ini(req: GenerateRequest) -> dict[str, str]:
    """Generate an INI file string from a config dict."""
    lines: list[str] = []
    config = req.config

    for key in SECTION_ORDER:
        section = config.get(key)
        if not section:
            continue

        # Skip optional sections when not enabled
        if key == "basin" and not config.get("control", {}).get("basin"):
            continue
        if key == "activeVolume" and not config.get("control", {}).get(
            "active_volume"
        ):
            continue
        if key == "dealloying" and not section.get("coordination_threshold"):
            continue

        section_name = SECTION_MAP.get(key, key)
        lines.append(f"[{section_name}]")

        for field, value in section.items():
            if value is None or value == "":
                continue
            if isinstance(value, bool):
                formatted = "True" if value else "False"
            else:
                formatted = str(value)
            lines.append(f"{field} = {formatted}")

        lines.append("")

    return {"ini": "\n".join(lines)}

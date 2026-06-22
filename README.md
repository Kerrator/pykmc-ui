# pykmc-ui

A web front-end for **[pyKMC](https://en.wikipedia.org/wiki/Kinetic_Monte_Carlo)**-style
off-lattice Kinetic Monte Carlo simulations. It is a **configuration builder** that turns the many
parameters of a pyKMC `input.in` file into a tabbed, validated form with a live preview — and,
optionally, a thin backend that can validate, launch, and monitor simulations on the local machine.

> Built with [Next.js](https://nextjs.org), React, Tailwind CSS, and [shadcn/ui](https://ui.shadcn.com).

## What it does

- **Tabbed config form** for every pyKMC section — Control, LAMMPS, Atomic Environment, Event Search,
  pARTn (saddle-point search), Rate Constant, PSR/IRA, Basin exploration, and Active Volume.
- **Presets** for common setups (Ni FCC monovacancy, Cu FCC SIA with basin, Ni(100) slab, NiFe alloy
  slab, and a blank defaults preset) that you can start from and tweak.
- **Live `input.in` preview** that updates as you edit, with conditional sections (e.g. the Basin tab
  only appears when basin exploration is enabled). Generated entirely in the browser.
- **Optional "Run Locally"** panel that validates the config against pyKMC's own Pydantic model and
  launches `mpirun -n <ranks> python -m pykmc -in input.in`, then streams the simulation log.

The config builder works **standalone in the browser** — you can build a config and copy the
generated `input.in` without running anything else. The validate/launch/monitor features require the
optional Python backend plus a working pyKMC + MPI installation.

## Architecture

```
┌────────────────────────┐         HTTP / SSE          ┌──────────────────────────┐
│  Next.js front-end      │  ───────────────────────▶   │  FastAPI backend         │
│  (config builder + UI)  │   /api/config, /api/files,  │  (optional)              │
│  generates input.in     │   /api/simulate             │  validate · launch ·     │
│  client-side            │                             │  monitor · file mgmt     │
└────────────────────────┘                             └────────────┬─────────────┘
                                                                     │ mpirun
                                                                     ▼
                                                       python -m pykmc -in input.in
```

## Prerequisites

- **Node.js** 18.18+ (or 20+) and npm — for the front-end.
- *(Optional, for Run Locally)* **Python** 3.10+, an MPI implementation providing `mpirun`, and a
  working **pyKMC** checkout/environment on the same machine.

## Quick start (front-end only)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Build a configuration, browse the live
`input.in` preview, and copy it into your own pyKMC run. No backend required.

## Optional: run the backend

The backend powers **Validate Config**, **Run Locally**, and simulation monitoring. It imports and
launches an existing pyKMC installation — it does **not** bundle pyKMC.

```bash
# from the repo root
python -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt

# tell the backend where to find things (see .env.example for all options)
export PYKMC_ROOT=/path/to/pyKMC                 # so pyKMC's Config model imports
export PYKMC_VENV_ACTIVATE="source /path/to/pykmc_env/bin/activate"  # optional
# export PYKMC_MPIRUN=/path/to/openmpi/bin/mpirun # optional, defaults to "mpirun"

uvicorn backend.main:app --port 8001 --reload
```

With the backend on port 8001 (the default the front-end expects), the **Run Locally** dialog can
validate the config and launch a simulation, streaming its log back into the UI.

## Configuration

All configuration is via environment variables; nothing is hardcoded. See
[`.env.example`](.env.example) for the full list.

| Variable | Side | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE` | frontend | `http://localhost:8001/api` | Backend API base URL (set in `.env.local`). |
| `PYKMC_ROOT` | backend | *(unset)* | Path to a pyKMC source tree for config validation. |
| `PYKMC_MPIRUN` | backend | `mpirun` | Path to the `mpirun` launcher. |
| `PYKMC_VENV_ACTIVATE` | backend | *(unset)* | Shell snippet sourced before launching pyKMC. |
| `PYKMC_UI_ORIGINS` | backend | `http://localhost:3000` | Comma-separated CORS origins. |

## Project structure

```
src/
  app/                 Next.js app router (page.tsx = the builder, layout, styles)
  components/          UI: config form, preset selector, INI preview, launch/monitor panels
  lib/                 ini-generator, presets, field metadata, config schema, API client
backend/               Optional FastAPI app
  main.py              App + CORS
  routes/              config (validate/generate), files (upload/list/delete), simulate
  services/            simulation_runner (mpirun process management)
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server at `localhost:3000`. |
| `npm run build` | Production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |

## License

[MIT](LICENSE) © 2026 Stephen Kerr

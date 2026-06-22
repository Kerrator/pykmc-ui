"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Play, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  launchSimulation,
  validateConfig,
  type SimulationInfo,
  type ValidateResponse,
} from "@/lib/api";

interface LaunchPanelProps {
  ini: string;
  defaultRanks: number;
  onLaunched: (sim: SimulationInfo) => void;
}

export function LaunchPanel({ ini, defaultRanks, onLaunched }: LaunchPanelProps) {
  const [open, setOpen] = useState(false);
  const [ranks, setRanks] = useState(defaultRanks);
  const [validation, setValidation] = useState<ValidateResponse | null>(null);
  const [validating, setValidating] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleValidate = async () => {
    setValidating(true);
    setError(null);
    try {
      const result = await validateConfig(ini);
      setValidation(result);
    } catch {
      setError("Backend not reachable. Start the API server: uvicorn backend.main:app --port 8001");
    } finally {
      setValidating(false);
    }
  };

  const handleLaunch = async () => {
    setLaunching(true);
    setError(null);
    try {
      const sim = await launchSimulation(ini, ranks);
      onLaunched(sim);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Launch failed");
    } finally {
      setLaunching(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="gap-1.5">
            <Play className="h-3.5 w-3.5" />
            Run Locally
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Launch Local Simulation</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="mpi-ranks">MPI Ranks</Label>
            <Input
              id="mpi-ranks"
              type="number"
              min={2}
              max={64}
              value={ranks}
              onChange={(e) => setRanks(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              n_sessions = {ranks - 1} (rank 0 is the manager)
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleValidate}
              disabled={validating}
              className="gap-1.5"
            >
              {validating && <Loader2 className="h-3 w-3 animate-spin" />}
              Validate Config
            </Button>
            {validation && (
              <Badge variant={validation.valid ? "default" : "destructive"} className="gap-1">
                {validation.valid ? (
                  <><CheckCircle2 className="h-3 w-3" /> Valid</>
                ) : (
                  <><AlertCircle className="h-3 w-3" /> Invalid</>
                )}
              </Badge>
            )}
          </div>

          {validation && !validation.valid && (
            <div className="bg-destructive/10 text-destructive text-xs rounded-md p-3 max-h-32 overflow-y-auto">
              {validation.errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 text-destructive text-xs rounded-md p-3">
              {error}
            </div>
          )}

          <div className="bg-muted rounded-md p-3">
            <code className="text-xs">
              mpirun -n {ranks} python -m pykmc -in input.in
            </code>
          </div>

          <Button
            className="w-full gap-1.5"
            onClick={handleLaunch}
            disabled={launching}
          >
            {launching ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Launching...</>
            ) : (
              <><Play className="h-4 w-4" /> Launch Simulation</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

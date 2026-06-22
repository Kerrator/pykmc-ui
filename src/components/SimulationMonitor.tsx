"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Square, RefreshCw, FileText } from "lucide-react";
import {
  getLogBatch,
  getSimStatus,
  stopSimulation,
  getOutputFile,
  type SimulationInfo,
} from "@/lib/api";

interface SimulationMonitorProps {
  simulation: SimulationInfo;
  onBack: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  running: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  stopped: "bg-gray-100 text-gray-800",
};

export function SimulationMonitor({ simulation: initial, onBack }: SimulationMonitorProps) {
  const [sim, setSim] = useState(initial);
  const [logs, setLogs] = useState<string[]>([]);
  const [outputContent, setOutputContent] = useState<string | null>(null);
  const [outputFile, setOutputFile] = useState<string | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef(0);

  // Poll logs and status
  useEffect(() => {
    const isTerminal = ["completed", "failed", "stopped"].includes(sim.status);
    if (isTerminal) return;

    const interval = setInterval(async () => {
      try {
        const [status, batch] = await Promise.all([
          getSimStatus(sim.sim_id),
          getLogBatch(sim.sim_id, cursorRef.current),
        ]);
        setSim(status);
        if (batch.lines.length > 0) {
          setLogs((prev) => [...prev, ...batch.lines]);
          cursorRef.current = batch.total;
        }
      } catch {
        // Backend unreachable
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sim.sim_id, sim.status]);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleStop = async () => {
    await stopSimulation(sim.sim_id);
    setSim((prev) => ({ ...prev, status: "stopped" }));
  };

  const handleViewOutput = async (filename: string) => {
    try {
      const content = await getOutputFile(sim.sim_id, filename);
      setOutputContent(content);
      setOutputFile(filename);
    } catch {
      setOutputContent("File not available yet.");
      setOutputFile(filename);
    }
  };

  const elapsed = sim.finished_at
    ? (sim.finished_at - sim.started_at).toFixed(1)
    : sim.started_at
      ? ((Date.now() / 1000 - sim.started_at)).toFixed(1)
      : "0";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            Back
          </Button>
          <h2 className="text-sm font-semibold font-mono">{sim.sim_id}</h2>
          <Badge className={STATUS_COLORS[sim.status] || ""}>{sim.status}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{elapsed}s</span>
          {sim.status === "running" && (
            <Button variant="destructive" size="sm" onClick={handleStop} className="gap-1">
              <Square className="h-3 w-3" /> Stop
            </Button>
          )}
        </div>
      </div>

      {/* Output file buttons */}
      <div className="flex gap-2">
        {["pykmc.out", "pykmc.log", "pykmc.events"].map((f) => (
          <Button
            key={f}
            variant={outputFile === f ? "default" : "outline"}
            size="sm"
            className="gap-1 text-xs"
            onClick={() => handleViewOutput(f)}
          >
            <FileText className="h-3 w-3" /> {f}
          </Button>
        ))}
      </div>

      {/* Output file viewer */}
      {outputContent && (
        <Card>
          <CardHeader className="py-2 px-4">
            <CardTitle className="text-xs font-mono flex items-center justify-between">
              {outputFile}
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => outputFile && handleViewOutput(outputFile)}
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-48">
              <pre className="text-[11px] font-mono p-4 leading-relaxed whitespace-pre-wrap">
                {outputContent}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Live log stream */}
      <Card>
        <CardHeader className="py-2 px-4">
          <CardTitle className="text-xs">
            Live Output ({logs.length} lines)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-64">
            <pre className="text-[11px] font-mono p-4 leading-relaxed">
              {logs.length === 0 ? (
                <span className="text-muted-foreground">Waiting for output...</span>
              ) : (
                logs.map((line, i) => (
                  <div key={i} className={line.includes("Error") || line.includes("error") ? "text-destructive" : ""}>
                    {line}
                  </div>
                ))
              )}
              <div ref={logEndRef} />
            </pre>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

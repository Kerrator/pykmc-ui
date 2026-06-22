"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface FormFieldProps {
  name: string;
  label: string;
  description: string;
  unit?: string;
  type?: "text" | "number" | "boolean" | "select";
  options?: string[];
  value: string | number | boolean | undefined;
  onChange: (value: string | number | boolean) => void;
  placeholder?: string;
}

export function ConfigFormField({
  name,
  label,
  description,
  unit,
  type = "text",
  options,
  value,
  onChange,
  placeholder,
}: FormFieldProps) {
  const id = `field-${name}`;

  if (type === "boolean") {
    return (
      <div className="flex items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-2">
          <Label htmlFor={id} className="text-sm font-medium">
            {label}
          </Label>
          <FieldTooltip description={description} />
        </div>
        <Switch
          id={id}
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
        />
      </div>
    );
  }

  if (type === "select" && options) {
    return (
      <div className="space-y-1.5 py-2">
        <div className="flex items-center gap-2">
          <Label htmlFor={id} className="text-sm font-medium">
            {label}
          </Label>
          <FieldTooltip description={description} />
        </div>
        <Select
          value={String(value ?? "")}
          onValueChange={(v) => onChange(v ?? "")}
        >
          <SelectTrigger id={id} className="w-full">
            <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 py-2">
      <div className="flex items-center gap-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        {unit && (
          <span className="text-xs text-muted-foreground">({unit})</span>
        )}
        <FieldTooltip description={description} />
      </div>
      <Input
        id={id}
        type={type === "number" ? "number" : "text"}
        step={type === "number" ? "any" : undefined}
        value={value === undefined ? "" : String(value)}
        onChange={(e) => {
          const v = e.target.value;
          if (type === "number") {
            onChange(v === "" ? "" : Number(v));
          } else {
            onChange(v);
          }
        }}
        placeholder={placeholder}
        className="font-mono text-sm"
      />
    </div>
  );
}

function FieldTooltip({ description }: { description: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
        }
      />
      <TooltipContent side="right" className="max-w-xs">
        <p className="text-xs">{description}</p>
      </TooltipContent>
    </Tooltip>
  );
}

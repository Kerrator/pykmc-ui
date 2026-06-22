"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { FieldMeta } from "@/lib/field-metadata";
import { ConfigFormField } from "./FormField";

interface SectionWrapperProps {
  title: string;
  description: string;
  fields: Record<string, FieldMeta>;
  values: Record<string, string | number | boolean | undefined>;
  onChange: (field: string, value: string | number | boolean) => void;
  fieldTypes?: Record<string, "text" | "number" | "boolean" | "select">;
  fieldOptions?: Record<string, string[]>;
}

export function SectionWrapper({
  description,
  fields,
  values,
  onChange,
  fieldTypes = {},
  fieldOptions = {},
}: SectionWrapperProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const basicFields = Object.entries(fields).filter(
    ([, meta]) => !meta.advanced
  );
  const advancedFields = Object.entries(fields).filter(
    ([, meta]) => meta.advanced
  );

  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground mb-4">{description}</p>
      <div className="grid gap-0">
        {basicFields.map(([key, meta]) => (
          <ConfigFormField
            key={key}
            name={key}
            label={meta.label}
            description={meta.description}
            unit={meta.unit}
            type={fieldTypes[key] || "text"}
            options={fieldOptions[key]}
            value={values[key]}
            onChange={(v) => onChange(key, v)}
          />
        ))}
      </div>
      {advancedFields.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {showAdvanced ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            {showAdvanced ? "Hide" : "Show"} advanced ({advancedFields.length})
          </button>
          {showAdvanced && (
            <div className="grid gap-0 mt-2 pl-2 border-l-2 border-muted">
              {advancedFields.map(([key, meta]) => (
                <ConfigFormField
                  key={key}
                  name={key}
                  label={meta.label}
                  description={meta.description}
                  unit={meta.unit}
                  type={fieldTypes[key] || "text"}
                  options={fieldOptions[key]}
                  value={values[key]}
                  onChange={(v) => onChange(key, v)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

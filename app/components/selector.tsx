"use client";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";

export interface SelectorOption { value: string; label: string }

// Generic selector: the options and the title come from props, so it can switch from
// domain to Persona or Category later without a layout change.
export function Selector({ value, options, onChange }: { value: string; options: SelectorOption[]; onChange: (v: string) => void }) {
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <Dropdown.Root>
      <Dropdown.Trigger className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-slate-600 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500">
        {current.label}
        <ChevronDown className="h-4 w-4" />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="start" sideOffset={4} className="z-50 min-w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
          {options.map((o) => (
            <Dropdown.Item key={o.value} onSelect={() => onChange(o.value)}
              className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-slate-100">
              {o.label}
              {o.value === value && <Check className="h-4 w-4 text-indigo-600" />}
            </Dropdown.Item>
          ))}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

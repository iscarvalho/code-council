"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import { NumberField } from "@base-ui/react/number-field";
import { Select } from "@base-ui/react/select";
import { Check, ChevronsUpDown, Minus, Plus } from "lucide-react";
import type { ComponentProps } from "react";

const control =
  "h-9 rounded-md border border-rule-strong bg-sheet text-ink transition-colors duration-150 " +
  "hover:not-data-disabled:border-faint data-disabled:cursor-not-allowed data-disabled:bg-well data-disabled:text-faint";

type ButtonProps = ComponentProps<typeof BaseButton> & { variant?: "primary" | "ghost" };

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const look =
    variant === "primary"
      ? "border-ink bg-ink text-paper hover:not-data-disabled:bg-ink-soft data-disabled:border-rule-strong data-disabled:bg-well data-disabled:text-faint"
      : "border-rule-strong bg-sheet text-ink hover:not-data-disabled:border-faint hover:not-data-disabled:bg-well";
  return (
    <BaseButton
      {...props}
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-md border px-4 font-medium whitespace-nowrap select-none transition-colors duration-150 data-disabled:cursor-not-allowed ${look} ${className}`}
    />
  );
}

interface OptionSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function OptionSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: OptionSelectProps<T>) {
  return (
    <Select.Root
      value={value}
      onValueChange={(v) => v && onChange(v as T)}
      disabled={disabled}
      modal={false}
    >
      <div className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
        <Select.Label className="text-muted">{label}</Select.Label>
        <Select.Trigger
          className={`${control} flex min-w-0 items-center justify-between gap-2 pr-2 pl-3 data-popup-open:border-hunk-ink`}
        >
          <Select.Value />
          <Select.Icon className="text-muted">
            <ChevronsUpDown size={14} strokeWidth={1.75} aria-hidden />
          </Select.Icon>
        </Select.Trigger>
      </div>
      <Select.Portal>
        <Select.Positioner sideOffset={4} className="z-20 outline-none" alignItemWithTrigger={false}>
          <Select.Popup className="min-w-(--anchor-width) origin-(--transform-origin) rounded-md border border-rule-strong bg-sheet py-1 shadow-[0_8px_24px_-8px_rgb(31_35_40/0.18)] transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            <Select.List>
              {options.map((option) => (
                <Select.Item
                  key={option}
                  value={option}
                  className="grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 py-1.5 pr-4 pl-2.5 outline-none select-none data-highlighted:bg-hunk data-highlighted:text-hunk-ink"
                >
                  <Select.ItemIndicator className="col-start-1">
                    <Check size={14} strokeWidth={2} aria-hidden />
                  </Select.ItemIndicator>
                  <Select.ItemText className="col-start-2">{option}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

interface NumberInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
}

export function NumberInput({ id, label, value, onChange, min, max, step = 1, disabled }: NumberInputProps) {
  const stepper =
    "flex h-full w-9 items-center justify-center text-muted transition-colors duration-150 hover:not-data-disabled:bg-well hover:not-data-disabled:text-ink data-disabled:text-faint";
  return (
    <NumberField.Root
      id={id}
      value={value}
      // An empty or invalid field keeps the last valid value instead of sending 0.
      onValueChange={(v) => v !== null && onChange(v)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className="grid grid-cols-[7.5rem_1fr] items-center gap-3"
    >
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <NumberField.Group className={`${control} flex w-36 items-stretch overflow-hidden`}>
        <NumberField.Decrement className={`${stepper} border-r border-rule`} aria-label={`Decrease ${label}`}>
          <Minus size={14} strokeWidth={1.75} aria-hidden />
        </NumberField.Decrement>
        <NumberField.Input className="w-full min-w-0 bg-transparent text-center tabular-nums outline-none" />
        <NumberField.Increment className={`${stepper} border-l border-rule`} aria-label={`Increase ${label}`}>
          <Plus size={14} strokeWidth={1.75} aria-hidden />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}

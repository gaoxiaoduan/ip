import type { ComponentProps } from "react";
import { ToggleGroup as Group, Toggle } from "@ui-sdk/react/toggle";
import { cn } from "@/lib/utils";

export function ToggleGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return (
    <Group
      data-slot="toggle-group"
      deselectable={false}
      className={cn("inline-flex rounded-md border border-hairline p-0.5", className)}
      {...props}
    />
  );
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof Toggle>) {
  return (
    <Toggle
      data-slot="toggle-group-item"
      className={cn(
        "min-h-8 cursor-pointer rounded-sm border-0 bg-transparent px-3 py-1 text-sm text-body hover:text-ink data-pressed:bg-ink/10 data-pressed:font-medium data-pressed:text-ink data-disabled:cursor-default data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

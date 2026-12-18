import type { ComponentProps } from "react";
import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Check } from "lucide-react";

export function Checkbox(props: ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      data-slot="checkbox"
      className="grid size-4 min-h-0 min-w-0 shrink-0 bg-transparent p-0 place-items-center rounded-sm border border-body data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground"
      {...props}
    >
      <CheckboxIndicator>
        <Check size={14} aria-hidden="true" />
      </CheckboxIndicator>
    </CheckboxPrimitive>
  );
}

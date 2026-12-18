import type { ComponentProps } from "react";
import { Input as InputPrimitive } from "@ui-sdk/react/input";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "h-11 min-w-0 w-full rounded-md border border-body bg-canvas px-3 text-base placeholder:text-mute disabled:opacity-60 aria-invalid:border-error",
        className,
      )}
      {...props}
    />
  );
}

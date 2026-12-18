import { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [message]);
  const title = label ?? "复制 " + text;
  return (
    <span className="relative inline-flex">
      <Button
        size="icon"
        variant="ghost"
        aria-label={title}
        title={title}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setMessage("已复制");
          } catch {
            setMessage("请手动复制");
          }
        }}
      >
        {!message ? <Copy /> : message === "已复制" ? <Check /> : <X />}
      </Button>
      <span aria-live="polite" className="copy-feedback">
        {message}
      </span>
    </span>
  );
}

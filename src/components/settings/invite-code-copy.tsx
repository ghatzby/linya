"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InviteCodeCopyProps {
  code: string;
}

export function InviteCodeCopy({ code }: InviteCodeCopyProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 font-mono text-lg tracking-[0.2em] text-center text-stone-900">
        {code}
      </div>
      <Button variant="secondary" size="icon" onClick={handleCopy}>
        {copied ? (
          <Check className="h-4 w-4 text-emerald-500" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}

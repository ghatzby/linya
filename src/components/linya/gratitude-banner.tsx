"use client";

import { useState } from "react";
import { Feather, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLinyaStore } from "@/store/linya-store";

export function GratitudeBanner() {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const pending = useLinyaStore((s) => s.getPendingGratitude());
  const getUser = useLinyaStore((s) => s.getUser);
  const respondGratitude = useLinyaStore((s) => s.respondGratitude);

  const visible = pending.filter((g) => !dismissed.includes(g.id));
  if (visible.length === 0) return null;

  const request = visible[0];
  const fromUser = getUser(request.fromUserId);

  return (
    <Card className="mb-6 border-dashed border-paper-shadow/80 bg-paper-aged/40 shadow-sm">
      <CardContent className="p-4 !pl-14">
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <Feather className="social-muted mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="social-muted text-xs uppercase tracking-wide">From the margin</p>
              <p className="mt-1 font-display text-ink">
                {fromUser?.name} thanked you in a Step
              </p>
              <p className="mt-0.5 text-sm text-ink-faint">
                Reason: {request.reasonLabel}
              </p>
              {request.note && (
                <p className="mt-2 border-l-2 border-accent/30 pl-3 text-sm italic text-ink-muted">
                  &ldquo;{request.note}&rdquo;
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => respondGratitude(request.id, "accepted")}
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => respondGratitude(request.id, "private")}
                >
                  Keep private
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => respondGratitude(request.id, "remove_requested")}
                >
                  Ask to remove
                </Button>
              </div>
            </div>
          </div>
          <button
            onClick={() => setDismissed((d) => [...d, request.id])}
            className="text-ink-faint hover:text-ink-muted"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

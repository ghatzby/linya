"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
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
    <Card className="mb-6 border-amber-200/60 bg-gradient-to-r from-amber-50/80 to-rose-50/80">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="font-medium text-stone-800">
                {fromUser?.name} thanked you in a Step
              </p>
              <p className="mt-0.5 text-sm text-stone-500">
                Reason: {request.reasonLabel}
              </p>
              {request.note && (
                <p className="mt-1 text-sm italic text-stone-600">
                  &ldquo;{request.note}&rdquo;
                </p>
              )}
              <p className="mt-2 text-sm text-stone-600">Accept gratitude?</p>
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
            className="text-stone-400 hover:text-stone-600"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

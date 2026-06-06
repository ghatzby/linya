"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CheerPicker } from "@/components/linya/cheer-picker";
import { UserAvatar } from "@/components/linya/user-avatar";
import { GRATITUDE_REASONS } from "@/data/mock-data";
import {
  formatRelativeDate,
  getStepTypeColor,
  getStepTypeLabel,
} from "@/lib/linya/helpers";
import { cn } from "@/lib/utils";
import { useLinyaStore } from "@/store/linya-store";
import type { CommentType, GratitudeReason } from "@/types/linya";

export default function StepDetailPage({
  params,
}: {
  params: Promise<{ id: string; stepId: string }>;
}) {
  const { id, stepId } = use(params);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const steps = useLinyaStore((s) => s.steps);
  const getUser = useLinyaStore((s) => s.getUser);
  const getStepComments = useLinyaStore((s) => s.getStepComments);
  const getStepIntertwines = useLinyaStore((s) => s.getStepIntertwines);
  const addComment = useLinyaStore((s) => s.addComment);
  const thankSomeone = useLinyaStore((s) => s.thankSomeone);
  const currentUserId = useLinyaStore((s) => s.currentUserId);
  const users = useLinyaStore((s) => s.users);

  const journey = getJourney(id);
  const step = steps.find((s) => s.id === stepId);
  if (!journey || !step) notFound();

  const creator = getUser(step.creatorId);
  const comments = getStepComments(stepId);
  const intertwines = getStepIntertwines(stepId);
  const isCreator = step.creatorId === currentUserId;

  const [commentOpen, setCommentOpen] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [commentType, setCommentType] = useState<CommentType>("support");
  const [thankOpen, setThankOpen] = useState(false);
  const [thankUserId, setThankUserId] = useState("");
  const [thankReason, setThankReason] = useState<GratitudeReason>("Supported me");
  const [thankNote, setThankNote] = useState("");

  const handleComment = () => {
    if (!commentBody.trim()) return;
    addComment(stepId, commentBody, commentType);
    setCommentBody("");
    setCommentOpen(false);
  };

  const handleThank = () => {
    if (!thankUserId) return;
    thankSomeone(stepId, thankUserId, thankReason, thankNote);
    setThankOpen(false);
  };

  return (
    <div className="app-gradient min-h-screen pb-12">
      <header className="mx-auto flex max-w-2xl items-center px-4 py-4">
        <Link href={`/journey/${id}`}>
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            {journey.title}
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge
            style={{
              backgroundColor: `${getStepTypeColor(step.type)}20`,
              color: getStepTypeColor(step.type),
            }}
          >
            {getStepTypeLabel(step.type)}
          </Badge>
          <span className="text-xs text-stone-400">
            {formatRelativeDate(step.createdAt)}
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold text-stone-900">
          {step.title}
        </h1>

        {creator && (
          <div className="mt-3 flex items-center gap-2">
            <UserAvatar user={creator} size="sm" />
            <span className="text-sm text-stone-500">{creator.name}</span>
          </div>
        )}

        <Card className="mt-6">
          <CardContent className="p-6">
            <p className="whitespace-pre-wrap text-stone-700 leading-relaxed">
              {step.body}
            </p>

            {step.progressChanged && step.metricValueAfter !== null && (
              <div
                className="mt-4 rounded-xl p-3 text-sm"
                style={{
                  backgroundColor: `${journey.themeColor}12`,
                  color: journey.themeColor,
                }}
              >
                Progress updated: {step.metricValueAfter} /{" "}
                {journey.metricTargetValue} {journey.metricUnit}
              </div>
            )}

            {step.mediaUrls.length > 0 && (
              <div className="mt-4 grid gap-2">
                {step.mediaUrls.map((url) => (
                  <div
                    key={url}
                    className="aspect-video rounded-xl bg-stone-100"
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {intertwines.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-3 text-sm font-semibold text-stone-700">
              Intertwined with
            </h2>
            <div className="space-y-2">
              {intertwines.map((int) => {
                const user = getUser(int.toUserId);
                return (
                  <div
                    key={int.id}
                    className="flex items-center gap-3 rounded-xl bg-white/60 p-3"
                  >
                    {user && <UserAvatar user={user} size="sm" />}
                    <div>
                      <p className="text-sm font-medium">
                        {user?.name} — {int.reasonLabel}
                      </p>
                      {int.note && (
                        <p className="text-xs text-stone-400">{int.note}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="mt-8">
          <CheerPicker
            stepId={stepId}
            allowCustom={step.cheerSetting === "custom"}
          />
        </section>

        {step.allowComments && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-stone-800">Comments</h2>
              <Button
                variant="secondary"
                size="sm"
                className="gap-1.5"
                onClick={() => setCommentOpen(true)}
              >
                <MessageCircle className="h-4 w-4" />
                Comment
              </Button>
            </div>

            {comments.length === 0 ? (
              <p className="text-sm text-stone-400">No comments yet.</p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => {
                  const author = getUser(c.userId);
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl bg-white/60 p-4"
                    >
                      <div className="flex items-center gap-2">
                        {author && <UserAvatar user={author} size="xs" />}
                        <span className="text-sm font-medium">{author?.name}</span>
                        <Badge variant="default" className="text-[10px]">
                          {c.type}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-stone-600">{c.body}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {isCreator && (
          <div className="mt-6">
            <Button
              variant="secondary"
              className="gap-2"
              onClick={() => setThankOpen(true)}
            >
              <Heart className="h-4 w-4" />
              Thank someone
            </Button>
          </div>
        )}
      </main>

      <Dialog open={commentOpen} onOpenChange={setCommentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a comment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="flex gap-2">
              {(["support", "advice", "question"] as CommentType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setCommentType(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs capitalize",
                    commentType === t
                      ? "border-amber-300 bg-amber-50"
                      : "border-stone-200"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <Textarea
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Your words..."
              rows={3}
            />
            <Button onClick={handleComment} disabled={!commentBody.trim()} className="w-full">
              Post comment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={thankOpen} onOpenChange={setThankOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thank someone</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              {users
                .filter((u) => u.id !== currentUserId)
                .map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setThankUserId(u.id)}
                    className={cn(
                      "w-full rounded-lg border p-2 text-left text-sm",
                      thankUserId === u.id
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {u.name}
                  </button>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {GRATITUDE_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setThankReason(r)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs",
                    thankReason === r
                      ? "border-amber-300 bg-amber-50"
                      : "border-stone-200"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
            <div>
              <Label>Note</Label>
              <Input
                className="mt-1"
                value={thankNote}
                onChange={(e) => setThankNote(e.target.value)}
              />
            </div>
            <Button onClick={handleThank} disabled={!thankUserId} className="w-full">
              Send gratitude request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

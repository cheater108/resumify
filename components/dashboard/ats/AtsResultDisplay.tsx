"use client";

import Link from "next/link";
import { CheckCircle2, XCircle, Lightbulb, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AtsResult } from "@/lib/ai/atsChecker";

function scoreColor(score: number) {
  if (score >= 75) return "text-green-600";
  if (score >= 50) return "text-amber-500";
  return "text-red-500";
}

function progressColor(score: number) {
  if (score >= 75) return "bg-green-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

function scoreLabel(score: number) {
  if (score >= 75) return "Strong Match";
  if (score >= 50) return "Moderate Match";
  return "Weak Match";
}

export default function AtsResultDisplay({ result }: { result: AtsResult }) {
  return (
    <div className="space-y-6">
      {/* Score */}
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-end gap-3 mb-3">
          <span className={`text-6xl font-bold tabular-nums ${scoreColor(result.score)}`}>
            {result.score}
          </span>
          <span className="text-muted-foreground text-lg mb-2">/100</span>
          <span className={`mb-2 text-sm font-medium ${scoreColor(result.score)}`}>
            — {scoreLabel(result.score)}
          </span>
        </div>
        <div className="relative h-2.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${progressColor(result.score)}`}
            style={{ width: `${result.score}%` }}
          />
        </div>
      </div>

      {/* Pros & Cons */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border bg-card p-5 space-y-2">
          <h3 className="font-semibold text-sm text-green-600 flex items-center gap-1.5">
            <CheckCircle2 className="size-4" /> Strengths
          </h3>
          <ul className="space-y-1.5">
            {result.pros.map((p, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 text-green-500 shrink-0">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-2">
          <h3 className="font-semibold text-sm text-red-500 flex items-center gap-1.5">
            <XCircle className="size-4" /> Weaknesses
          </h3>
          <ul className="space-y-1.5">
            {result.cons.map((c, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 text-red-400 shrink-0">✗</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Keywords */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-semibold text-sm">Keyword Analysis</h3>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Matched ({result.keywords.matched.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {result.keywords.matched.map((k) => (
              <Badge key={k} variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                {k}
              </Badge>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Missing ({result.keywords.missing.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {result.keywords.missing.map((k) => (
              <Badge key={k} variant="secondary" className="bg-red-100 text-red-600 border-red-200">
                {k}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="rounded-2xl border bg-card p-5 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-1.5">
          <Lightbulb className="size-4 text-amber-500" /> Suggestions
        </h3>
        <ol className="space-y-2">
          {result.suggestions.map((s, i) => (
            <li key={i} className="text-sm text-muted-foreground flex gap-2.5">
              <span className="shrink-0 size-5 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      {/* CTA */}
      <Button asChild className="w-full gap-2">
        <Link href="/resume-builder">
          Build Optimised Resume
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </div>
  );
}

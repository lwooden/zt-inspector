"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VerificationMarks } from "@/components/verification-marks";
import type { ImplementationStatus } from "@/db/schema";
import type { PillarOutcomeAssessment } from "@/lib/types/projects";
import {
  CURRENT_PERCENTAGE_OPTIONS,
  STATUS_OPTIONS,
  formatStatus,
  formatTargetDate,
  useOutcomeStatementEditor,
} from "@/lib/use-outcome-statement-editor";

type OutcomeStatementCardProps = {
  outcome: PillarOutcomeAssessment;
  projectId?: number;
  pillarId?: number;
  environmentId?: number;
  environmentName?: string;
};

const fieldClass =
  "mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent";

const iconButtonClass =
  "inline-flex size-8 items-center justify-center border border-transparent text-foreground transition-colors hover:border-border hover:bg-background hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function OutcomeStatementCard({
  projectId,
  pillarId,
  environmentId,
  environmentName,
  outcome,
}: OutcomeStatementCardProps) {
  const editor = useOutcomeStatementEditor({
    outcome,
    projectId,
    environmentId,
    environmentName,
  });

  return (
    <li className="border border-border bg-surface px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-foreground">
            {projectId != null && pillarId != null ? (
              <Link
                href={`/projects/${projectId}/pillars/${pillarId}/outcomes/${outcome.id}`}
                className="underline-offset-2 hover:text-accent hover:underline"
              >
                {outcome.code}
              </Link>
            ) : (
              outcome.code
            )}
            {editor.updatedLabel ? ` - updated ${editor.updatedLabel}` : ""}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-muted">
            {outcome.capabilityCode} - {outcome.capabilityName}
          </p>
          {editor.custodyLabel ? (
            <p className="mt-1 text-xs text-muted">{editor.custodyLabel}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {editor.canVerify && !editor.editing ? (
            <span className="mr-1">
              <VerificationMarks
                verification={editor.verification}
                fullyVerified={editor.fullyVerified}
                pending={editor.pending}
                roleLabel={editor.roleLabel}
                onVerifyRole={editor.onVerifyRole}
                onUnverifyRole={editor.onUnverifyRole}
              />
            </span>
          ) : null}
          <span className="inline-block border border-border bg-background px-2 py-0.5 font-mono text-xs lowercase text-foreground">
            {outcome.ztLevel}
          </span>
          {!editor.editing ? (
            <button
              type="button"
              aria-label={`Edit statement for ${outcome.code}`}
              className={iconButtonClass}
              onClick={editor.startEditing}
            >
              <Pencil className="size-4" aria-hidden strokeWidth={2} />
            </button>
          ) : null}
        </div>
      </div>

      {editor.editing ? (
        <form onSubmit={editor.onSubmit} className="mt-4 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-start">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted">
                Measurable outcome
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                {outcome.definition}
              </p>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Implementation Details
                </span>
                <textarea
                  className={`${fieldClass} min-h-28 resize-y`}
                  value={editor.statement}
                  onChange={(event) => editor.setStatement(event.target.value)}
                  disabled={editor.pending}
                />
              </label>
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Gap Analysis
                </span>
                <textarea
                  className={`${fieldClass} min-h-20 resize-y`}
                  value={editor.gap}
                  onChange={(event) => editor.setGap(event.target.value)}
                  disabled={editor.pending}
                  placeholder="What remains to reach the target"
                />
              </label>
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Risk Analysis
                </span>
                <textarea
                  className={`${fieldClass} min-h-20 resize-y`}
                  value={editor.risk}
                  onChange={(event) => editor.setRisk(event.target.value)}
                  disabled={editor.pending}
                  placeholder="Risk while below the target"
                />
              </label>
            </div>
            <div className="flex flex-col gap-3 md:w-44 md:shrink-0">
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Status
                </span>
                <select
                  className={fieldClass}
                  value={editor.status}
                  onChange={(event) =>
                    editor.onStatusChange(
                      event.target.value as ImplementationStatus,
                    )
                  }
                  disabled={editor.pending}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Current %
                </span>
                <select
                  className={fieldClass}
                  value={editor.currentPercentage}
                  onChange={(event) =>
                    editor.onCurrentPercentageChange(Number(event.target.value))
                  }
                  disabled={editor.percentageDisabled}
                >
                  {CURRENT_PERCENTAGE_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value}%
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Target %
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  className={fieldClass}
                  value={editor.targetPercentage}
                  onChange={(event) =>
                    editor.onTargetPercentageChange(Number(event.target.value))
                  }
                  disabled={editor.percentageDisabled}
                />
              </label>
              {editor.showTargetDate ? (
                <label className="block text-sm">
                  <span className="text-xs uppercase tracking-wide text-muted">
                    Target Implementation Date
                  </span>
                  <input
                    type="date"
                    className={fieldClass}
                    value={editor.targetImplementationDate}
                    onChange={(event) =>
                      editor.setTargetImplementationDate(event.target.value)
                    }
                    disabled={editor.pending}
                  />
                </label>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={editor.pending}>
              {editor.pending ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={editor.pending}
              onClick={editor.cancelEditing}
            >
              Cancel
            </Button>
            {editor.canRevert ? (
              <Button
                type="button"
                variant="secondary"
                disabled={editor.pending}
                onClick={editor.onRevert}
              >
                Use environment
              </Button>
            ) : null}
          </div>
        </form>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-start">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-muted">
              Measurable outcome
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
              {outcome.definition}
            </p>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Implementation Details
              </p>
              {outcome.statement != null && outcome.statement.trim() !== "" ? (
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                  {outcome.statement}
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted">
                  No implementation statement yet
                </p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Gap Analysis
              </p>
              {outcome.gap != null && outcome.gap.trim() !== "" ? (
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                  {outcome.gap}
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted">No gap described yet</p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Risk Analysis
              </p>
              {outcome.risk != null && outcome.risk.trim() !== "" ? (
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                  {outcome.risk}
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted">No risk described yet</p>
              )}
            </div>
          </div>
          <div className="md:w-44 md:shrink-0 md:text-right">
            <p className="text-xs uppercase tracking-wide text-muted">Status</p>
            <p className="mt-1 font-mono text-xs lowercase text-foreground">
              {formatStatus(outcome.status)}
            </p>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted">
              Progress
            </p>
            <p className="mt-1 font-mono text-xs text-foreground">
              {outcome.currentPercentage}% / {outcome.targetPercentage}%
            </p>
            {projectId != null && outcome.source === "project" ? (
              <>
                <p className="mt-3 text-xs uppercase tracking-wide text-muted">
                  Target Implementation Date
                </p>
                {outcome.targetImplementationDate ? (
                  <p className="mt-1 font-mono text-xs text-foreground">
                    {formatTargetDate(outcome.targetImplementationDate)}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted">No date set</p>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </li>
  );
}

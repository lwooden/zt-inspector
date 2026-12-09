"use client";

import { Pencil } from "lucide-react";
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

type OutcomeStatementDetailProps = {
  outcome: PillarOutcomeAssessment;
  projectId: number;
  projectName: string;
  pillarName: string;
  environmentName?: string;
};

const fieldClass =
  "mt-2 w-full border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent";

const iconButtonClass =
  "inline-flex size-10 items-center justify-center border border-transparent text-foreground transition-colors hover:border-border hover:bg-background hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function ProseBlock({
  label,
  children,
  empty,
}: {
  label: string;
  children?: string | null;
  empty: string;
}) {
  const hasContent = children != null && children.trim() !== "";
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
        {label}
      </h2>
      {hasContent ? (
        <p className="whitespace-pre-wrap break-words text-base leading-7 text-foreground">
          {children}
        </p>
      ) : (
        <p className="text-base leading-7 text-muted">{empty}</p>
      )}
    </section>
  );
}

export function OutcomeStatementDetail({
  outcome,
  projectId,
  projectName,
  pillarName,
  environmentName,
}: OutcomeStatementDetailProps) {
  const editor = useOutcomeStatementEditor({
    outcome,
    projectId,
    environmentName,
  });

  return (
    <div className="flex flex-col gap-10 border border-border bg-surface px-6 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-col gap-6 border-b border-border pb-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0 max-w-3xl">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {outcome.code}
            </h1>
            <p className="mt-2 text-base text-muted">
              {projectName} · {pillarName}
            </p>
            <p className="mt-1 font-mono text-sm text-muted">
              {outcome.capabilityCode} - {outcome.capabilityName}
            </p>
            {editor.custodyLabel ? (
              <p className="mt-3 text-sm text-muted">{editor.custodyLabel}</p>
            ) : null}
            {editor.updatedLabel ? (
              <p className="mt-1 text-sm text-muted">
                Updated {editor.updatedLabel}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {editor.canVerify && !editor.editing ? (
              <VerificationMarks
                verification={editor.verification}
                fullyVerified={editor.fullyVerified}
                pending={editor.pending}
                roleLabel={editor.roleLabel}
                onVerifyRole={editor.onVerifyRole}
                onUnverifyRole={editor.onUnverifyRole}
                size="md"
              />
            ) : null}
            <span className="inline-block border border-border bg-surface px-3 py-1.5 font-mono text-sm lowercase text-foreground">
              {outcome.ztLevel}
            </span>
            {!editor.editing ? (
              <button
                type="button"
                aria-label={`Edit statement for ${outcome.code}`}
                className={iconButtonClass}
                onClick={editor.startEditing}
              >
                <Pencil className="size-5" aria-hidden strokeWidth={2} />
              </button>
            ) : null}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${outcome.source === "project" ? "lg:grid-cols-3" : ""}`}
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Status
            </p>
            <p className="mt-2 font-mono text-base lowercase text-foreground">
              {formatStatus(outcome.status)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Progress
            </p>
            <p className="mt-2 font-mono text-base text-foreground">
              {outcome.currentPercentage}% / {outcome.targetPercentage}%
            </p>
          </div>
          {outcome.source === "project" ? (
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Target Implementation Date
              </p>
              {outcome.targetImplementationDate ? (
                <p className="mt-2 font-mono text-base text-foreground">
                  {formatTargetDate(outcome.targetImplementationDate)}
                </p>
              ) : (
                <p className="mt-2 text-base text-muted">No date set</p>
              )}
            </div>
          ) : null}
        </div>
      </header>

      {editor.editing ? (
        <form onSubmit={editor.onSubmit} className="flex flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Measurable outcome
            </h2>
            <p className="whitespace-pre-wrap break-words text-base leading-7 text-foreground">
              {outcome.definition}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="flex flex-col gap-8">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  Implementation Details
                </span>
                <textarea
                  className={`${fieldClass} min-h-40 resize-y`}
                  value={editor.statement}
                  onChange={(event) => editor.setStatement(event.target.value)}
                  disabled={editor.pending}
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  Gap Analysis
                </span>
                <textarea
                  className={`${fieldClass} min-h-32 resize-y`}
                  value={editor.gap}
                  onChange={(event) => editor.setGap(event.target.value)}
                  disabled={editor.pending}
                  placeholder="What remains to reach the target"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  Risk Analysis
                </span>
                <textarea
                  className={`${fieldClass} min-h-32 resize-y`}
                  value={editor.risk}
                  onChange={(event) => editor.setRisk(event.target.value)}
                  disabled={editor.pending}
                  placeholder="Risk while below the target"
                />
              </label>
            </div>

            <div className="flex flex-col gap-6">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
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
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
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
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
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
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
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

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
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
        <div className="flex flex-col gap-10">
          <ProseBlock label="Measurable outcome" empty="No definition">
            {outcome.definition}
          </ProseBlock>
          <ProseBlock
            label="Implementation Details"
            empty="No implementation statement yet"
          >
            {outcome.statement}
          </ProseBlock>
          <ProseBlock label="Gap Analysis" empty="No gap described yet">
            {outcome.gap}
          </ProseBlock>
          <ProseBlock label="Risk Analysis" empty="No risk described yet">
            {outcome.risk}
          </ProseBlock>
        </div>
      )}
    </div>
  );
}

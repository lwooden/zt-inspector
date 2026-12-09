"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import {
  revertStatement,
  unverifyStatement,
  upsertStatement,
  verifyStatement,
  type ImplementationStatementRow,
} from "@/app/actions/projects";
import {
  unverifyEnvironmentStatement,
  upsertEnvironmentStatement,
  verifyEnvironmentStatement,
} from "@/app/actions/environments";
import type { ImplementationStatus } from "@/db/schema";
import { normalizeStatementStatus } from "@/lib/posture";
import { formatRelativeTime } from "@/lib/relative-time";
import type { PillarOutcomeAssessment } from "@/lib/types/projects";
import {
  EMPTY_VERIFICATION,
  isFullyVerified,
  VERIFICATION_ROLE_META,
  type StatementVerification,
  type VerificationRole,
} from "@/lib/verification";

export const STATUS_OPTIONS: { value: ImplementationStatus; label: string }[] = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "implemented", label: "Implemented" },
  { value: "not_applicable", label: "Not applicable" },
];

export const CURRENT_PERCENTAGE_OPTIONS = Array.from(
  { length: 21 },
  (_, index) => index * 5,
);

export function formatStatus(status: PillarOutcomeAssessment["status"]) {
  if (status === null) return "not assessed";
  return status.replaceAll("_", " ");
}

export function formatTargetDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function verificationFromStatement(
  statement: ImplementationStatementRow,
): StatementVerification {
  return {
    projectManagerAt: statement.verifiedByProjectManagerAt,
    productManagerAt: statement.verifiedByProductManagerAt,
    ztLeadAt: statement.verifiedByZtLeadAt,
  };
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type UseOutcomeStatementEditorArgs = {
  outcome: PillarOutcomeAssessment;
  projectId?: number;
  environmentId?: number;
  environmentName?: string;
};

export function useOutcomeStatementEditor({
  outcome,
  projectId,
  environmentId,
  environmentName,
}: UseOutcomeStatementEditorArgs) {
  const router = useRouter();
  const isClient = useIsClient();
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<ImplementationStatus>(
    outcome.status ?? "not_started",
  );
  const [statement, setStatement] = useState(outcome.statement ?? "");
  const [gap, setGap] = useState(outcome.gap ?? "");
  const [risk, setRisk] = useState(outcome.risk ?? "");
  const [currentPercentage, setCurrentPercentage] = useState(
    outcome.currentPercentage,
  );
  const [targetPercentage, setTargetPercentage] = useState(
    outcome.targetPercentage,
  );
  const [targetImplementationDate, setTargetImplementationDate] = useState(
    outcome.targetImplementationDate ?? "",
  );
  const [verification, setVerification] = useState<StatementVerification>(
    outcome.verification ?? EMPTY_VERIFICATION,
  );
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setVerification(outcome.verification ?? EMPTY_VERIFICATION);
  }, [outcome.verification]);

  const percentageDisabled = status === "not_applicable" || pending;
  const showTargetDate = projectId != null;
  const updatedLabel =
    isClient && outcome.updatedAt != null
      ? formatRelativeTime(outcome.updatedAt)
      : "";
  const canVerify = outcome.status === "implemented";
  const fullyVerified = isFullyVerified(verification);
  const custodyLabel =
    projectId == null
      ? null
      : outcome.source === "project"
        ? "Project Override"
        : `Inherited from ${environmentName ?? "environment"}`;
  const canRevert = projectId != null && outcome.source === "project";

  function resetForm() {
    setStatus(outcome.status ?? "not_started");
    setStatement(outcome.statement ?? "");
    setGap(outcome.gap ?? "");
    setRisk(outcome.risk ?? "");
    setCurrentPercentage(outcome.currentPercentage);
    setTargetPercentage(outcome.targetPercentage);
    setTargetImplementationDate(outcome.targetImplementationDate ?? "");
  }

  function startEditing() {
    resetForm();
    setEditing(true);
  }

  function cancelEditing() {
    resetForm();
    setEditing(false);
  }

  function onStatusChange(next: ImplementationStatus) {
    setStatus(next);
    if (next === "implemented") {
      setCurrentPercentage(targetPercentage);
    } else if (next === "not_started") {
      setCurrentPercentage(0);
    } else if (next === "in_progress" && currentPercentage === 0) {
      setCurrentPercentage(5);
    }
  }

  function onCurrentPercentageChange(next: number) {
    setCurrentPercentage(next);
    if (status === "not_applicable") return;
    setStatus(normalizeStatementStatus("not_started", next, targetPercentage));
  }

  function onTargetPercentageChange(next: number) {
    const clamped = Math.max(1, Math.min(100, next));
    setTargetPercentage(clamped);
    if (status === "not_applicable") return;
    setStatus(normalizeStatementStatus(status, currentPercentage, clamped));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const trimmedStatement = statement.trim();
      const trimmedGap = gap.trim();
      const trimmedRisk = risk.trim();
      const input = {
        status,
        statement: trimmedStatement === "" ? null : trimmedStatement,
        gap: trimmedGap === "" ? null : trimmedGap,
        risk: trimmedRisk === "" ? null : trimmedRisk,
        currentPercentage,
        targetPercentage,
        targetImplementationDate: showTargetDate
          ? targetImplementationDate.trim() === ""
            ? null
            : targetImplementationDate.trim()
          : (outcome.targetImplementationDate ?? null),
      };
      const result =
        projectId != null
          ? await upsertStatement(projectId, outcome.id, input)
          : await upsertEnvironmentStatement(
              environmentId ?? "",
              outcome.id,
              input,
            );

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setVerification(verificationFromStatement(result.statement));
      toast.success("Statement updated");
      setEditing(false);
      router.refresh();
    } catch {
      toast.error("Failed to update statement");
    } finally {
      setPending(false);
    }
  }

  async function onRevert() {
    if (projectId == null) return;
    setPending(true);
    try {
      const result = await revertStatement(projectId, outcome.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Reverted to environment");
      setEditing(false);
      router.refresh();
    } catch {
      toast.error("Failed to revert statement");
    } finally {
      setPending(false);
    }
  }

  async function onVerifyRole(role: VerificationRole) {
    setPending(true);
    try {
      const result =
        projectId != null
          ? await verifyStatement(projectId, outcome.id, role)
          : await verifyEnvironmentStatement(
              environmentId ?? "",
              outcome.id,
              role,
            );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setVerification(verificationFromStatement(result.statement));
      toast.success(`${VERIFICATION_ROLE_META[role].label} verified`);
      router.refresh();
    } catch {
      toast.error("Failed to verify statement");
    } finally {
      setPending(false);
    }
  }

  async function onUnverifyRole(role: VerificationRole) {
    setPending(true);
    try {
      const result =
        projectId != null
          ? await unverifyStatement(projectId, outcome.id, role)
          : await unverifyEnvironmentStatement(
              environmentId ?? "",
              outcome.id,
              role,
            );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setVerification(verificationFromStatement(result.statement));
      toast.success(`${VERIFICATION_ROLE_META[role].label} cleared`);
      router.refresh();
    } catch {
      toast.error("Failed to clear verification");
    } finally {
      setPending(false);
    }
  }

  function roleLabel(role: VerificationRole) {
    const meta = VERIFICATION_ROLE_META[role];
    const at = verification[meta.field];
    if (at == null) return meta.label;
    const relative = isClient ? formatRelativeTime(at) : "";
    return relative ? `${meta.label} · verified ${relative}` : meta.label;
  }

  return {
    editing,
    status,
    statement,
    gap,
    risk,
    currentPercentage,
    targetPercentage,
    targetImplementationDate,
    verification,
    pending,
    percentageDisabled,
    showTargetDate,
    updatedLabel,
    canVerify,
    fullyVerified,
    custodyLabel,
    canRevert,
    setStatement,
    setGap,
    setRisk,
    setTargetImplementationDate,
    startEditing,
    cancelEditing,
    onStatusChange,
    onCurrentPercentageChange,
    onTargetPercentageChange,
    onSubmit,
    onRevert,
    onVerifyRole,
    onUnverifyRole,
    roleLabel,
  };
}

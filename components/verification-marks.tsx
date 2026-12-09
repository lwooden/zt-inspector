"use client";

import { Check } from "lucide-react";
import {
  canAttestRole,
  canClearRole,
  VERIFICATION_ROLE_META,
  VERIFICATION_ROLES,
  type StatementVerification,
  type VerificationRole,
} from "@/lib/verification";

type VerificationMarksProps = {
  verification: StatementVerification;
  fullyVerified: boolean;
  pending: boolean;
  roleLabel: (role: VerificationRole) => string;
  onVerifyRole: (role: VerificationRole) => void;
  onUnverifyRole: (role: VerificationRole) => void;
  size?: "sm" | "md";
};

export function VerificationMarks({
  verification,
  fullyVerified,
  pending,
  roleLabel,
  onVerifyRole,
  onUnverifyRole,
  size = "sm",
}: VerificationMarksProps) {
  const markSize = size === "md" ? "size-5" : "size-4";
  const iconSize = size === "md" ? "size-3" : "size-2.5";

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${fullyVerified ? "opacity-100" : "opacity-90"}`}
      role="group"
      aria-label="Verification checkpoints"
    >
      {VERIFICATION_ROLES.map((role) => {
        const meta = VERIFICATION_ROLE_META[role];
        const filled = verification[meta.field] != null;
        const canAttest = canAttestRole(verification, role);
        const canClear = canClearRole(verification, role);
        const interactive = filled ? canClear : canAttest;
        const label = roleLabel(role);

        if (!interactive) {
          return (
            <span
              key={role}
              className={`inline-flex ${markSize} shrink-0 items-center justify-center rounded-full border border-border bg-background`}
              title={label}
              aria-label={label}
            />
          );
        }

        return (
          <button
            key={role}
            type="button"
            className={`inline-flex ${markSize} shrink-0 items-center justify-center rounded-full border transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50`}
            style={
              filled
                ? {
                    backgroundColor: meta.color,
                    borderColor: meta.color,
                  }
                : {
                    borderColor: meta.color,
                    backgroundColor: "transparent",
                  }
            }
            title={label}
            aria-label={
              filled
                ? `Clear ${meta.label} verification`
                : `Mark verified as ${meta.label}`
            }
            disabled={pending}
            onClick={() => (filled ? onUnverifyRole(role) : onVerifyRole(role))}
          >
            {filled ? (
              <Check
                className={`${iconSize} text-white`}
                aria-hidden
                strokeWidth={3}
              />
            ) : null}
          </button>
        );
      })}
    </span>
  );
}

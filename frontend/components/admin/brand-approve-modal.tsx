"use client";

import * as React from "react";
import { api } from "@/lib/api";

export interface BrandApproveTarget {
  id: string;
  name: string;
  email: string;
}

interface BrandApproveModalProps {
  target: BrandApproveTarget | null;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * In-app confirmation modal for approving a brand enquiry, matching the
 * creator review modal styling (replacing native browser confirm/alert).
 */
export function BrandApproveModal({ target, onClose, onSuccess }: BrandApproveModalProps) {
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  React.useEffect(() => {
    setResult(null);
    setSubmitting(false);
  }, [target?.id]);

  if (!target) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await api.admin.approveBrandEnquiry(target.id);
      if (res?.emailSent === false) {
        setResult({
          ok: true,
          message: `Account created, but email failed to send: ${res.emailError || "Unknown error"}`,
        });
      } else {
        setResult({
          ok: true,
          message: `Brand account created and login credentials emailed to ${target.email}.`,
        });
      }
      onSuccess();
    } catch (err: any) {
      setResult({
        ok: false,
        message: err?.message || "Failed to approve brand enquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#161824] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-4 text-slate-200">
        <h3 className="text-lg font-bold text-white">
          APPROVE Brand: {target.name}
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          Approving this enquiry will create a Brand account for{" "}
          <span className="text-slate-200 font-semibold">{target.email}</span>,
          grant Brand Portal access, and email their default login credentials.
        </p>

        {result && (
          <div
            className={
              result.ok
                ? "rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
                : "rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            }
          >
            {result.message}
          </div>
        )}

        <div className="pt-3 flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            {result?.ok ? "Close" : "Cancel"}
          </button>
          {!result?.ok && (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Approving…" : "Confirm APPROVE"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

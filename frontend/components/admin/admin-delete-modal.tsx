"use client";

import * as React from "react";
import { api } from "@/lib/api";

export interface DeleteTarget {
  kind: "creator" | "brand";
  id: string;
  name: string;
  email: string;
}

interface AdminDeleteModalProps {
  target: DeleteTarget | null;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * In-app confirmation modal for permanently deleting a creator application or
 * brand enquiry along with its associated user account and workspace.
 */
export function AdminDeleteModal({ target, onClose, onSuccess }: AdminDeleteModalProps) {
  const [deleting, setDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setError(null);
    setDeleting(false);
  }, [target?.id, target?.kind]);

  if (!target) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    setError(null);
    try {
      if (target.kind === "creator") {
        await api.admin.deleteApplication(target.id);
      } else {
        await api.admin.deleteBrandEnquiry(target.id);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to delete account.");
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#161824] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-4 text-slate-200">
        <h3 className="text-lg font-bold text-white">
          DELETE {target.kind === "creator" ? "Creator" : "Brand"}: {target.name}
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          This will permanently delete{" "}
          <span className="text-slate-200 font-semibold">{target.email}</span>,
          their {target.kind === "creator" ? "application & creator profile" : "enquiry & brand profile"},
          and their user account. This action cannot be undone.
        </p>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="pt-3 flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/20 disabled:opacity-50 cursor-pointer"
          >
            {deleting ? "Deleting…" : "Confirm DELETE"}
          </button>
        </div>
      </div>
    </div>
  );
}

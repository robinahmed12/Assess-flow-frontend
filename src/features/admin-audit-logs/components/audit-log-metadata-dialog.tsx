"use client";

import { useState } from "react";
import { CheckIcon, CodeIcon, CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/src/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog";
import {
  formatActor,
  formatAuditDate,
  formatMetadata,
  toEntityLabel,
} from "../utils/audit-log-format";
import type { AuditLogDto } from "../types/audit-log.dto";

export interface AuditLogMetadataDialogProps {
  log: AuditLogDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuditLogMetadataDialog({
  log,
  open,
  onOpenChange,
}: AuditLogMetadataDialogProps) {
  const [copied, setCopied] = useState(false);

  const formattedJson = log ? formatMetadata(log.metadata) || "No metadata recorded." : "";

  const handleCopyJson = async () => {
    if (!formattedJson) return;
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      toast.success("Metadata JSON copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy metadata");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
              <CodeIcon className="size-4" weight="bold" />
            </span>
            <div>
              <DialogTitle className="font-heading text-base font-bold text-[#111322]">
                Audit Event Payload
              </DialogTitle>
              <DialogDescription className="text-xs text-[#5A5D70]">
                {log
                  ? `${log.action} · ${toEntityLabel(log.entityType)} · ${formatAuditDate(log.createdAt)}`
                  : "No audit log selected"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {log && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DCD0]/80 bg-[#FAF8F5] px-3.5 py-2 text-xs">
            <span className="text-[#5A5D70]">
              Actor:{" "}
              <strong className="text-[#111322]">{formatActor(log.actor)}</strong>
            </span>
            <span className="font-mono text-[11px] text-[#8A8D9F]">
              ID: {log.entityId}
            </span>
          </div>
        )}

        <div className="relative">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => void handleCopyJson()}
            className="absolute top-2.5 right-2.5 h-7 rounded-lg bg-white/10 px-2 text-[11px] font-semibold text-[#E3CCAE] hover:bg-white/20 hover:text-white"
          >
            {copied ? (
              <CheckIcon className="size-3.5 text-emerald-400" weight="bold" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
            {copied ? "Copied" : "Copy JSON"}
          </Button>

          <pre className="max-h-[55vh] overflow-auto rounded-xl border border-[#262A56]/30 bg-[#111322] p-4 pr-24 font-mono text-xs leading-relaxed text-[#E3CCAE]">
            {formattedJson}
          </pre>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

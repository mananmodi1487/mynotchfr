import { useMemo } from 'react';
import { Copy, KeyRound, X } from 'lucide-react';
import type { ShelfFile } from '../types/notch';
import {
  formatFileSize,
  generateEphemeralKey,
  generateQrMatrix,
} from '../utils/notchLogic';

interface QrTransferModalProps {
  open: boolean;
  files: ShelfFile[];
  sessionSeed: number;
  onCopyLink: (url: string) => void;
  onClose: () => void;
}

export function QrTransferModal({
  open,
  files,
  sessionSeed,
  onCopyLink,
  onClose,
}: QrTransferModalProps) {
  const sessionKey = useMemo(
    () => generateEphemeralKey(sessionSeed),
    [sessionSeed],
  );
  const transferUrl = `http://192.168.1.24:5180/drop?k=${sessionKey}`;
  const matrix = useMemo(() => generateQrMatrix(transferUrl, 21), [transferUrl]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Phone File Transfer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#0A0A0A] border border-[#1A1A1A] p-5 text-white shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Local LAN File Transfer
            </h2>
            <p className="text-xs text-[#9A9A9A] mt-0.5">
              {files.length} staged {files.length === 1 ? 'file' : 'files'} ready
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR transfer dialog"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Deterministic SVG QR Code */}
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="p-3 rounded-2xl bg-white">
            <svg
              viewBox="0 0 21 21"
              className="w-40 h-40 shape-rendering-crispEdges"
              role="img"
              aria-label={`QR code for ${transferUrl}`}
            >
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#000000" />
                  ) : null,
                ),
              )}
            </svg>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-[#9A9A9A]">
            <KeyRound className="w-3.5 h-3.5 text-white" />
            <span>Session key:</span>
            <span className="text-white font-semibold">{sessionKey}</span>
          </div>
        </div>

        {/* Staged files summary */}
        <div className="max-h-24 overflow-y-auto notch-scroll space-y-1 border-t border-[#1A1A1A] pt-3">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between text-xs text-[#9A9A9A]"
            >
              <span className="truncate text-white">{f.name}</span>
              <span className="font-mono tabular-nums shrink-0 ml-2">
                {formatFileSize(f.sizeBytes)}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onCopyLink(transferUrl)}
          className="w-full py-2 px-4 rounded-xl bg-white text-black text-xs font-semibold flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy Local Transfer URL</span>
        </button>
      </div>
    </div>
  );
}

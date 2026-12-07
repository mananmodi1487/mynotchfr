import { useRef, useState } from 'react';
import {
  Copy,
  FileText,
  Lock,
  Pin,
  Plus,
  QrCode,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import type { ClipboardEntry, ShelfFile } from '../../types/notch';
import {
  formatFileSize,
  maskClipboardContent,
  sortAndFilterClipboard,
} from '../../utils/notchLogic';

interface ShelfPanelProps {
  clipboardItems: ClipboardEntry[];
  vaultLocked: boolean;
  shelfFiles: ShelfFile[];
  onAddClipboard: (content: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onCopyClipboard: (content: string) => void;
  onToggleVaultLock: () => void;
  onAddShelfFiles: (files: ShelfFile[]) => void;
  onRemoveShelfFile: (id: string) => void;
  onOpenQrTransfer: () => void;
}

export function ShelfPanel({
  clipboardItems,
  vaultLocked,
  shelfFiles,
  onAddClipboard,
  onTogglePinClipboard,
  onDeleteClipboard,
  onCopyClipboard,
  onToggleVaultLock,
  onAddShelfFiles,
  onRemoveShelfFile,
  onOpenQrTransfer,
}: ShelfPanelProps) {
  const [mode, setMode] = useState<'clipboard' | 'files'>('clipboard');
  const [draft, setDraft] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleClipboard = sortAndFilterClipboard(clipboardItems, '');

  const handleSubmitClip = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddClipboard(trimmed);
    setDraft('');
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: ShelfFile[] = Array.from(fileList).map((f, idx) => ({
      id: `file-${Date.now()}-${idx}`,
      name: f.name,
      sizeBytes: f.size,
      mimeType: f.type || 'application/octet-stream',
      addedAt: Date.now(),
    }));
    onAddShelfFiles(added);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const desktopJson = e.dataTransfer.getData('application/x-mynotch-file');
    if (desktopJson) {
      try {
        const parsed = JSON.parse(desktopJson) as ShelfFile;
        onAddShelfFiles([{ ...parsed, id: `shelf-${Date.now()}`, addedAt: Date.now() }]);
        return;
      } catch {
        // Fallback to native files
      }
    }
    handleFilesSelected(e.dataTransfer.files);
  };

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Sub-mode switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#141414] border border-[#1A1A1A]">
          <button
            type="button"
            onClick={() => setMode('clipboard')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
              mode === 'clipboard'
                ? 'bg-white text-black'
                : 'text-[#9A9A9A] hover:text-white'
            }`}
          >
            Clipboard ({clipboardItems.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('files')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
              mode === 'files'
                ? 'bg-white text-black'
                : 'text-[#9A9A9A] hover:text-white'
            }`}
          >
            File Shelf ({shelfFiles.length})
          </button>
        </div>

        {mode === 'clipboard' ? (
          <button
            type="button"
            onClick={onToggleVaultLock}
            aria-label={vaultLocked ? 'Unlock encrypted clipboard' : 'Lock encrypted clipboard'}
            className={`px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap ${
              vaultLocked
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                : 'bg-[#141414] border-[#1A1A1A] text-[#9A9A9A] hover:text-white'
            }`}
          >
            {vaultLocked ? (
              <>
                <Lock className="w-3 h-3" />
                <span>Encrypted</span>
              </>
            ) : (
              <>
                <Unlock className="w-3 h-3" />
                <span>Unlocked</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenQrTransfer}
            disabled={shelfFiles.length === 0}
            className="px-2 py-1 rounded-lg border border-[#1A1A1A] bg-[#141414] text-white text-[11px] flex items-center gap-1 hover:bg-[#1E1E1E] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <QrCode className="w-3 h-3" />
            <span>QR Share</span>
          </button>
        )}
      </div>

      {mode === 'clipboard' ? (
        <div className="flex flex-col flex-1 min-h-0 gap-1.5">
          <form onSubmit={handleSubmitClip} className="flex items-center gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Save snippet or link to clipboard..."
              aria-label="New clipboard entry"
              className="flex-1 bg-[#121212] border border-[#1A1A1A] rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-[#666666] focus:outline-none focus:border-white/40"
            />
            <button
              type="submit"
              aria-label="Add clipboard entry"
              className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex-1 overflow-y-auto notch-scroll space-y-1 pr-0.5">
            {visibleClipboard.length === 0 ? (
              <div className="text-[11px] text-[#9A9A9A] text-center py-4">
                Clipboard history is empty.
              </div>
            ) : (
              visibleClipboard.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-[#121212] border border-[#1A1A1A]"
                >
                  <span className="text-[11px] text-white truncate font-mono">
                    {maskClipboardContent(entry.content, vaultLocked)}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onCopyClipboard(entry.content)}
                      aria-label={`Copy ${entry.content}`}
                      className="p-1 text-[#9A9A9A] hover:text-white transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePinClipboard(entry.id)}
                      aria-label={entry.pinned ? 'Unpin entry' : 'Pin entry'}
                      className={`p-1 transition-colors ${
                        entry.pinned ? 'text-amber-300' : 'text-[#9A9A9A] hover:text-white'
                      }`}
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClipboard(entry.id)}
                      aria-label="Delete clipboard entry"
                      className="p-1 text-[#9A9A9A] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`flex-1 min-h-0 flex flex-col gap-1.5 rounded-xl border border-dashed p-2 transition-colors ${
            isDragOver ? 'border-white bg-white/5' : 'border-[#262626] bg-[#101010]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          {shelfFiles.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex flex-col items-center justify-center gap-1 text-[#9A9A9A] hover:text-white transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="text-[11px]">Drop files here or click to stage</span>
            </button>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto notch-scroll space-y-1 pr-0.5">
                {shelfFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-[#161616] border border-[#1A1A1A]"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FileText className="w-3 h-3 text-[#9A9A9A] shrink-0" />
                      <span className="text-[11px] text-white truncate">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono tabular-nums text-[#9A9A9A]">
                        {formatFileSize(file.sizeBytes)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveShelfFile(file.id)}
                        aria-label={`Remove ${file.name}`}
                        className="text-[#9A9A9A] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] text-[#9A9A9A] hover:text-white text-center py-0.5 transition-colors"
              >
                + Add another file
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

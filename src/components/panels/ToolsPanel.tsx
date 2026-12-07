import { Bell, Camera, Mic, MicOff, Phone, Pipette } from 'lucide-react';
import { formatDuration } from '../../utils/notchLogic';

interface ToolsPanelProps {
  micMuted: boolean;
  callActive: boolean;
  callSeconds: number;
  colorPickerActive: boolean;
  lastPickedColor: string;
  onToggleMicMute: () => void;
  onToggleCallTimer: () => void;
  onActivateColorPicker: () => void;
  onCaptureSnip: () => void;
  onTriggerNotification: () => void;
}

export function ToolsPanel({
  micMuted,
  callActive,
  callSeconds,
  colorPickerActive,
  lastPickedColor,
  onToggleMicMute,
  onToggleCallTimer,
  onActivateColorPicker,
  onCaptureSnip,
  onTriggerNotification,
}: ToolsPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      <button
        type="button"
        onClick={onToggleMicMute}
        aria-pressed={micMuted}
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-colors ${
          micMuted
            ? 'bg-red-500/15 border-red-500/40 text-red-200'
            : 'bg-[#121212] border-[#1A1A1A] text-white hover:bg-[#191919]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {micMuted ? (
            <MicOff className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <Mic className="w-4 h-4 text-white shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-[11px] font-medium truncate">
              {micMuted ? 'Mic Muted' : 'Mic Live'}
            </div>
            <div className="text-[10px] font-mono text-[#9A9A9A]">Ctrl+Alt+M</div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onToggleCallTimer}
        aria-pressed={callActive}
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-colors ${
          callActive
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            : 'bg-[#121212] border-[#1A1A1A] text-white hover:bg-[#191919]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Phone className="w-4 h-4 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium truncate">
              {callActive ? 'In Call' : 'Call Timer'}
            </div>
            <div className="text-[10px] font-mono tabular-nums text-[#9A9A9A]">
              {formatDuration(callSeconds)}
            </div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onActivateColorPicker}
        aria-pressed={colorPickerActive}
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-colors ${
          colorPickerActive
            ? 'bg-white text-black border-white'
            : 'bg-[#121212] border-[#1A1A1A] text-white hover:bg-[#191919]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Pipette className="w-4 h-4 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium truncate">Color Picker</div>
            <div
              className={`text-[10px] font-mono ${
                colorPickerActive ? 'text-neutral-700' : 'text-[#9A9A9A]'
              }`}
            >
              {lastPickedColor}
            </div>
          </div>
        </div>
        <span
          className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
          style={{ backgroundColor: lastPickedColor }}
        />
      </button>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onCaptureSnip}
          aria-label="Capture screen snip to shelf"
          className="flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-xl border border-[#1A1A1A] bg-[#121212] text-white hover:bg-[#191919] transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
          <span className="text-[10px] font-medium">Snip</span>
        </button>

        <button
          type="button"
          onClick={onTriggerNotification}
          aria-label="Test mirrored notification"
          className="flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-xl border border-[#1A1A1A] bg-[#121212] text-white hover:bg-[#191919] transition-colors"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="text-[10px] font-medium">Notify</span>
        </button>
      </div>
    </div>
  );
}

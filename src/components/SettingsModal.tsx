import { X } from 'lucide-react';
import type { NotchSettings, PillDisplayMode } from '../types/notch';

interface SettingsModalProps {
  open: boolean;
  settings: NotchSettings;
  onUpdate: (patch: Partial<NotchSettings>) => void;
  onClose: () => void;
}

const PILL_MODES: { value: PillDisplayMode; label: string }[] = [
  { value: 'lyrics', label: 'Lyrics' },
  { value: 'clock', label: 'Clock' },
  { value: 'timer', label: 'Timer' },
  { value: 'minimal', label: 'Minimal' },
];

export function SettingsModal({
  open,
  settings,
  onUpdate,
  onClose,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="MyNotch Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#0A0A0A] border border-[#1A1A1A] p-5 text-white shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">MyNotch Settings</h2>
            <p className="text-xs text-[#9A9A9A] mt-0.5">
              Behavior, appearance, and global shortcuts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Pill Display Mode */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white block">
              Collapsed Pill Display
            </label>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#121212] border border-[#1A1A1A]">
              {PILL_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => onUpdate({ pillDisplayMode: m.value })}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    settings.pillDisplayMode === m.value
                      ? 'bg-white text-black'
                      : 'text-[#9A9A9A] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hover-out delay */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="hover-delay-range"
                className="text-xs font-medium text-white"
              >
                Hover-out collapse delay
              </label>
              <span className="text-xs font-mono tabular-nums text-[#9A9A9A]">
                {settings.hoverOutDelayMs} ms
              </span>
            </div>
            <input
              id="hover-delay-range"
              type="range"
              min={150}
              max={800}
              step={50}
              value={settings.hoverOutDelayMs}
              onChange={(e) =>
                onUpdate({ hoverOutDelayMs: Number(e.target.value) })
              }
              className="w-full h-1.5 bg-[#1A1A1A] rounded-full appearance-none cursor-pointer accent-white"
            />
          </div>

          {/* Night Light warmth */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="night-warmth-range"
                className="text-xs font-medium text-white"
              >
                Night Light color warmth
              </label>
              <span className="text-xs font-mono tabular-nums text-[#9A9A9A]">
                {settings.nightLightWarmth}%
              </span>
            </div>
            <input
              id="night-warmth-range"
              type="range"
              min={15}
              max={75}
              step={5}
              value={settings.nightLightWarmth}
              onChange={(e) =>
                onUpdate({ nightLightWarmth: Number(e.target.value) })
              }
              className="w-full h-1.5 bg-[#1A1A1A] rounded-full appearance-none cursor-pointer accent-white"
            />
          </div>

          {/* Toggle switches */}
          <div className="space-y-2 pt-1 border-t border-[#1A1A1A]">
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-xs text-white">
                Auto-hide during exclusive fullscreen
              </span>
              <input
                type="checkbox"
                checked={settings.autoHideFullscreen}
                onChange={(e) =>
                  onUpdate({ autoHideFullscreen: e.target.checked })
                }
                className="w-4 h-4 accent-white rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-xs text-white">
                DWM backdrop blur on expanded island
              </span>
              <input
                type="checkbox"
                checked={settings.dwmBackdropBlur}
                onChange={(e) =>
                  onUpdate({ dwmBackdropBlur: e.target.checked })
                }
                className="w-4 h-4 accent-white rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-xs text-white">
                Show Open-Meteo weather in pinned widget
              </span>
              <input
                type="checkbox"
                checked={settings.showWeatherInWidget}
                onChange={(e) =>
                  onUpdate({ showWeatherInWidget: e.target.checked })
                }
                className="w-4 h-4 accent-white rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Hotkey reference */}
          <div className="pt-2 border-t border-[#1A1A1A] flex items-center justify-between text-[11px] text-[#9A9A9A]">
            <span>Shortcuts</span>
            <span className="font-mono">
              Ctrl+Alt+M Mic · Ctrl+Alt+C Picker · Esc Collapse
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

import {
  Bluetooth,
  Gauge,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  BellOff,
} from 'lucide-react';
import type { PowerMode } from '../../types/notch';

interface ControlsPanelProps {
  volume: number;
  muted: boolean;
  brightness: number;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  nightLight: boolean;
  focusAssist: boolean;
  powerMode: PowerMode;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onBrightnessChange: (value: number) => void;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleNightLight: () => void;
  onToggleFocusAssist: () => void;
  onCyclePowerMode: () => void;
}

export function ControlsPanel({
  volume,
  muted,
  brightness,
  wifiEnabled,
  bluetoothEnabled,
  nightLight,
  focusAssist,
  powerMode,
  onVolumeChange,
  onToggleMute,
  onBrightnessChange,
  onToggleWifi,
  onToggleBluetooth,
  onToggleNightLight,
  onToggleFocusAssist,
  onCyclePowerMode,
}: ControlsPanelProps) {
  const powerShort =
    powerMode === 'Best Performance'
      ? 'Turbo'
      : powerMode === 'Power Saver'
        ? 'Saver'
        : 'Balanced';

  return (
    <div className="flex flex-col justify-between h-full gap-2.5">
      <div className="space-y-2">
        {/* Volume Row */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute volume' : 'Mute volume'}
            className="w-7 h-7 rounded-lg bg-[#141414] border border-[#1A1A1A] flex items-center justify-center text-white hover:bg-[#1E1E1E] transition-colors shrink-0"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5 text-[#9A9A9A]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-white" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            aria-label="Master volume"
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-full h-1.5 bg-[#1A1A1A] rounded-full appearance-none cursor-pointer accent-white"
          />
          <span className="text-[11px] font-mono tabular-nums text-[#9A9A9A] w-9 text-right shrink-0">
            {muted ? 'Mute' : `${volume}%`}
          </span>
        </div>

        {/* Brightness Row */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#141414] border border-[#1A1A1A] flex items-center justify-center text-white shrink-0">
            <Sun className="w-3.5 h-3.5 text-white" />
          </div>
          <input
            type="range"
            min={25}
            max={100}
            value={brightness}
            aria-label="Display brightness"
            onChange={(e) => onBrightnessChange(Number(e.target.value))}
            className="w-full h-1.5 bg-[#1A1A1A] rounded-full appearance-none cursor-pointer accent-white"
          />
          <span className="text-[11px] font-mono tabular-nums text-[#9A9A9A] w-9 text-right shrink-0">
            {brightness}%
          </span>
        </div>
      </div>

      {/* Quick Control Tiles */}
      <div className="grid grid-cols-5 gap-1.5 pt-1">
        <button
          type="button"
          onClick={onToggleWifi}
          aria-pressed={wifiEnabled}
          aria-label="Toggle Wi-Fi"
          className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-medium transition-colors duration-75 whitespace-nowrap ${
            wifiEnabled
              ? 'bg-white text-black border-white'
              : 'bg-[#121212] text-[#9A9A9A] border-[#1A1A1A] hover:text-white'
          }`}
        >
          <Wifi className="w-3.5 h-3.5" />
          <span>Wi-Fi</span>
        </button>

        <button
          type="button"
          onClick={onToggleBluetooth}
          aria-pressed={bluetoothEnabled}
          aria-label="Toggle Bluetooth"
          className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-medium transition-colors duration-75 whitespace-nowrap ${
            bluetoothEnabled
              ? 'bg-white text-black border-white'
              : 'bg-[#121212] text-[#9A9A9A] border-[#1A1A1A] hover:text-white'
          }`}
        >
          <Bluetooth className="w-3.5 h-3.5" />
          <span>BT</span>
        </button>

        <button
          type="button"
          onClick={onToggleNightLight}
          aria-pressed={nightLight}
          aria-label="Toggle Night Light"
          className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-medium transition-colors duration-75 whitespace-nowrap ${
            nightLight
              ? 'bg-amber-400/95 text-black border-amber-300'
              : 'bg-[#121212] text-[#9A9A9A] border-[#1A1A1A] hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Night</span>
        </button>

        <button
          type="button"
          onClick={onToggleFocusAssist}
          aria-pressed={focusAssist}
          aria-label="Toggle Focus Assist"
          className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-medium transition-colors duration-75 whitespace-nowrap ${
            focusAssist
              ? 'bg-white text-black border-white'
              : 'bg-[#121212] text-[#9A9A9A] border-[#1A1A1A] hover:text-white'
          }`}
        >
          <BellOff className="w-3.5 h-3.5" />
          <span>Focus</span>
        </button>

        <button
          type="button"
          onClick={onCyclePowerMode}
          aria-label={`Power mode: ${powerMode}. Click to switch`}
          className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border bg-[#121212] text-white border-[#1A1A1A] hover:bg-[#1B1B1B] text-[10px] font-medium transition-colors whitespace-nowrap"
        >
          <Gauge className="w-3.5 h-3.5 text-[#9A9A9A]" />
          <span className="truncate max-w-full">{powerShort}</span>
        </button>
      </div>
    </div>
  );
}

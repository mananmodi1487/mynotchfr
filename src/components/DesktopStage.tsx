import { useState } from 'react';
import {
  BatteryCharging,
  Bell,
  CloudSun,
  FileText,
  Maximize2,
  MicOff,
  Minimize2,
  Pin,
  Settings,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { IslandTab, NotchSettings, ShelfFile } from '../types/notch';
import {
  computeDisplayFilter,
  formatClock,
  formatTimeZoneClock,
} from '../utils/notchLogic';

interface DesktopStageProps {
  wallpaperUrl: string;
  now: Date;
  brightness: number;
  nightLight: boolean;
  wifiEnabled: boolean;
  volume: number;
  muted: boolean;
  micMuted: boolean;
  isExpanded: boolean;
  isPinned: boolean;
  widgetPinned: boolean;
  colorPickerActive: boolean;
  fullscreenActive: boolean;
  settings: NotchSettings;
  sampleFiles: ShelfFile[];
  swatches: { label: string; hex: string }[];
  onStageFile: (file: ShelfFile) => void;
  onPickColor: (hex: string) => void;
  onCancelColorPicker: () => void;
  onToggleExpand: () => void;
  onOpenIslandTab: (tab: IslandTab) => void;
  onTogglePin: () => void;
  onTriggerNotification: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onResetAll: () => void;
}

export function DesktopStage({
  wallpaperUrl,
  now,
  brightness,
  nightLight,
  wifiEnabled,
  volume,
  muted,
  micMuted,
  isExpanded,
  isPinned,
  widgetPinned,
  colorPickerActive,
  fullscreenActive,
  settings,
  sampleFiles,
  swatches,
  onStageFile,
  onPickColor,
  onCancelColorPicker,
  onToggleExpand,
  onOpenIslandTab,
  onTogglePin,
  onTriggerNotification,
  onToggleFullscreen,
  onOpenSettings,
  onResetAll,
}: DesktopStageProps) {
  const [trayMenuOpen, setTrayMenuOpen] = useState(false);
  const [wallpaperError, setWallpaperError] = useState(false);

  const filterStyle = computeDisplayFilter(
    brightness,
    nightLight,
    settings.nightLightWarmth,
  );

  const tokyoClock = formatTimeZoneClock(now, 'Asia/Tokyo');
  const londonClock = formatTimeZoneClock(now, 'Europe/London');

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#050506] select-none flex flex-col">
      {/* Filtered Desktop Surface (Brightness + Night Light actually affect monitor canvas) */}
      <div
        className="relative flex-1 overflow-hidden transition-[filter] duration-150"
        style={{ filter: filterStyle }}
        data-testid="desktop-canvas"
      >
        {/* Wallpaper Background */}
        {!wallpaperError ? (
          <img
            src={wallpaperUrl}
            alt="Obsidian desktop wallpaper"
            referrerPolicy="no-referrer"
            onError={() => setWallpaperError(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#090B10] via-[#10131A] to-[#050506]" />
        )}

        {/* Subtle vignette for contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/50 pointer-events-none" />

        {/* Desktop Sample Files (Left Column) */}
        <div className="relative z-10 p-6 pt-14 flex flex-col items-start gap-3 w-fit">
          {sampleFiles.map((file) => (
            <button
              key={file.id}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(
                  'application/x-mynotch-file',
                  JSON.stringify(file),
                );
              }}
              onClick={() => onStageFile(file)}
              title="Click or drag onto MyNotch to stage in File Shelf"
              className="group w-32 p-2 rounded-xl flex flex-col items-center gap-1.5 text-center hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white transition-colors duration-75"
            >
              <span className="w-10 h-10 rounded-xl bg-[#0A0A0A]/85 border border-[#1A1A1A] flex items-center justify-center text-white group-hover:border-white/30 transition-colors duration-75">
                <FileText className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-medium leading-tight text-white/90 drop-shadow truncate max-w-full">
                {file.name}
              </span>
            </button>
          ))}
        </div>

        {/* Optional Pinned Desktop Widget (F10) */}
        {widgetPinned && (
          <aside
            aria-label="Pinned desktop widget"
            data-testid="pinned-desktop-widget"
            className="absolute top-14 right-6 z-10 w-64 rounded-2xl bg-[#0A0A0A]/90 backdrop-blur-md border border-[#1A1A1A] p-4 text-white shadow-xl space-y-3"
          >
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums">
                  {formatClock(now)}
                </div>
                <div className="text-[11px] text-[#9A9A9A]">
                  Local · Tokyo {tokyoClock} · London {londonClock}
                </div>
              </div>
              {settings.showWeatherInWidget && (
                <div className="flex items-center gap-1 text-xs text-white/90 shrink-0">
                  <CloudSun className="w-3.5 h-3.5 text-amber-300" />
                  <span className="font-mono tabular-nums">18°C</span>
                </div>
              )}
            </div>

            <div className="pt-2.5 border-t border-[#1A1A1A] grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <div className="text-[#9A9A9A]">Battery</div>
                <div className="font-mono tabular-nums flex items-center gap-1 mt-0.5">
                  <BatteryCharging className="w-3 h-3 text-emerald-400" />
                  <span>88%</span>
                </div>
              </div>
              <div>
                <div className="text-[#9A9A9A]">CPU</div>
                <div className="font-mono tabular-nums mt-0.5">14%</div>
              </div>
              <div>
                <div className="text-[#9A9A9A]">RAM</div>
                <div className="font-mono tabular-nums mt-0.5">6.2 GB</div>
              </div>
            </div>
          </aside>
        )}

        {/* Color Picker Eyedropper Bar (Ctrl+Alt+C) */}
        {colorPickerActive && (
          <div
            role="region"
            aria-label="Screen color picker"
            className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 rounded-2xl bg-[#0A0A0A]/95 border border-[#1A1A1A] px-4 py-2.5 flex items-center gap-3 shadow-2xl"
          >
            <span className="text-xs font-medium text-white whitespace-nowrap">
              Sample a surface color:
            </span>
            <div className="flex items-center gap-1.5">
              {swatches.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onPickColor(swatch.hex)}
                  aria-label={`Pick ${swatch.label} ${swatch.hex}`}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#141414] border border-[#1A1A1A] hover:border-white/40 transition-colors whitespace-nowrap"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/20"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="text-[11px] font-mono text-white">
                    {swatch.hex}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onCancelColorPicker}
              aria-label="Cancel color picker"
              className="p-1 text-[#9A9A9A] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Exclusive Fullscreen Simulator Overlay */}
        {fullscreenActive && (
          <div
            role="region"
            aria-label="Exclusive fullscreen window"
            data-testid="fullscreen-overlay"
            className="absolute inset-0 z-30 bg-[#07080B] flex flex-col items-center justify-center p-6 text-center gap-4"
          >
            <div className="max-w-md space-y-2">
              <h1 className="text-xl font-semibold text-white text-balance">
                Exclusive Fullscreen Viewport
              </h1>
              <p className="text-sm text-[#9A9A9A]">
                {settings.autoHideFullscreen
                  ? 'MyNotch automatically hides while an exclusive fullscreen game or video is active.'
                  : 'Auto-hide in fullscreen is disabled in Settings, so MyNotch remains visible above this surface.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold flex items-center gap-2 hover:bg-neutral-200 transition-colors"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Fullscreen</span>
            </button>
          </div>
        )}
      </div>

      {/* Windows-style Bottom Taskbar + System Tray */}
      <footer className="relative z-40 h-12 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#1A1A1A] px-4 flex items-center justify-between gap-4 shrink-0">
        {/* Left: Workspace Actions */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-semibold tracking-tight text-white whitespace-nowrap shrink-0 pr-2">
            MyNotch
          </span>

          <button
            type="button"
            onClick={onToggleExpand}
            className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#1A1A1A] text-xs font-medium text-white hover:bg-[#1E1E1E] transition-colors whitespace-nowrap shrink-0"
          >
            {isExpanded ? 'Collapse Island' : 'Expand Island'}
          </button>

          <button
            type="button"
            onClick={onTriggerNotification}
            className="hidden sm:flex px-3 py-1.5 rounded-lg bg-[#141414] border border-[#1A1A1A] text-xs font-medium text-[#9A9A9A] hover:text-white hover:bg-[#1E1E1E] transition-colors items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Send Notification</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="hidden sm:flex px-3 py-1.5 rounded-lg bg-[#141414] border border-[#1A1A1A] text-xs font-medium text-[#9A9A9A] hover:text-white hover:bg-[#1E1E1E] transition-colors items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fullscreen Mode</span>
          </button>
        </div>

        {/* Right: System Tray + MyNotch Tray Icon + Clock */}
        <div className="relative flex items-center gap-2 shrink-0">
          {micMuted && (
            <button
              type="button"
              onClick={() => onOpenIslandTab('tools')}
              aria-label="Microphone is muted. Open Tools"
              className="p-1.5 rounded-lg text-red-400 hover:bg-[#141414] transition-colors"
            >
              <MicOff className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenIslandTab('controls')}
            aria-label="Open quick controls"
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[#9A9A9A] hover:text-white hover:bg-[#141414] transition-colors"
          >
            {wifiEnabled ? (
              <Wifi className="w-3.5 h-3.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" />
            )}
            {muted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>

          {/* MyNotch System Tray Icon + Menu */}
          <button
            type="button"
            onClick={() => setTrayMenuOpen((prev) => !prev)}
            aria-expanded={trayMenuOpen}
            aria-label="MyNotch system tray menu"
            data-testid="tray-icon-button"
            className="w-7 h-7 rounded-lg bg-[#141414] border border-[#1A1A1A] flex items-center justify-center hover:border-white/30 transition-colors"
          >
            <span className="w-3.5 h-1.5 rounded-full bg-white block" />
          </button>

          <div className="pl-2 border-l border-[#1A1A1A] text-right">
            <div className="text-[11px] font-mono tabular-nums text-white leading-tight">
              {formatClock(now)}
            </div>
            <div className="text-[10px] font-mono tabular-nums text-[#9A9A9A] leading-tight">
              {now.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>

          {/* Tray Context Menu */}
          {trayMenuOpen && (
            <div
              role="menu"
              aria-label="MyNotch tray menu"
              className="absolute bottom-12 right-0 w-48 rounded-xl bg-[#0A0A0A] border border-[#1A1A1A] p-1.5 shadow-2xl z-50 space-y-0.5"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onTogglePin();
                  setTrayMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs text-white hover:bg-[#1A1A1A] flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Pin className="w-3.5 h-3.5 text-[#9A9A9A]" />
                  <span>{isPinned ? 'Unpin Island' : 'Pin Island Open'}</span>
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenSettings();
                  setTrayMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs text-white hover:bg-[#1A1A1A] flex items-center gap-2 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#9A9A9A]" />
                <span>Settings</span>
              </button>

              <div className="my-1 border-t border-[#1A1A1A]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onResetAll();
                  setTrayMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
              >
                Reset Workspace
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

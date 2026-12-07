import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  MicOff,
  Pin,
  PinOff,
  Settings,
} from 'lucide-react';
import type {
  ClipboardEntry,
  IslandTab,
  LyricLine,
  MediaTrack,
  MirroredNotification,
  NotchSettings,
  PowerMode,
  ReminderItem,
  ShelfFile,
} from '../types/notch';
import { formatClock, formatDuration, getActiveLyricLine } from '../utils/notchLogic';
import { ControlsPanel } from './panels/ControlsPanel';
import { MediaPanel } from './panels/MediaPanel';
import { ShelfPanel } from './panels/ShelfPanel';
import { FocusPanel } from './panels/FocusPanel';
import { ToolsPanel } from './panels/ToolsPanel';

interface NotchIslandProps {
  isExpanded: boolean;
  isPinned: boolean;
  isHiddenFullscreen: boolean;
  activeTab: IslandTab;
  settings: NotchSettings;
  now: Date;
  // Controls
  volume: number;
  muted: boolean;
  brightness: number;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  nightLight: boolean;
  focusAssist: boolean;
  powerMode: PowerMode;
  // Media
  track: MediaTrack;
  isPlaying: boolean;
  positionSec: number;
  lyrics: LyricLine[];
  albumArtUrl: string;
  // Shelf & Clipboard
  clipboardItems: ClipboardEntry[];
  vaultLocked: boolean;
  shelfFiles: ShelfFile[];
  // Focus
  timerSeconds: number;
  timerRunning: boolean;
  reminders: ReminderItem[];
  widgetPinned: boolean;
  // Tools & Notifications
  micMuted: boolean;
  callActive: boolean;
  callSeconds: number;
  colorPickerActive: boolean;
  lastPickedColor: string;
  activeNotification: MirroredNotification | null;
  statusBanner: string | null;
  // Handlers
  onExpand: () => void;
  onCollapse: () => void;
  onTogglePin: () => void;
  onSelectTab: (tab: IslandTab) => void;
  onOpenSettings: () => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onBrightnessChange: (v: number) => void;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleNightLight: () => void;
  onToggleFocusAssist: () => void;
  onCyclePowerMode: () => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeekMedia: (sec: number) => void;
  onAddClipboard: (content: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onCopyClipboard: (content: string) => void;
  onToggleVaultLock: () => void;
  onAddShelfFiles: (files: ShelfFile[]) => void;
  onRemoveShelfFile: (id: string) => void;
  onOpenQrTransfer: () => void;
  onToggleTimer: () => void;
  onResetTimer: (sec: number) => void;
  onToggleReminder: (id: string) => void;
  onAddReminder: (title: string) => void;
  onTogglePinWidget: () => void;
  onToggleMicMute: () => void;
  onToggleCallTimer: () => void;
  onActivateColorPicker: () => void;
  onCaptureSnip: () => void;
  onTriggerNotification: () => void;
}

const TABS: { id: IslandTab; label: string }[] = [
  { id: 'controls', label: 'Controls' },
  { id: 'media', label: 'Media' },
  { id: 'shelf', label: 'Shelf' },
  { id: 'focus', label: 'Focus' },
  { id: 'tools', label: 'Tools' },
];

export function NotchIsland(props: NotchIslandProps) {
  const {
    isExpanded,
    isPinned,
    isHiddenFullscreen,
    activeTab,
    settings,
    now,
    isPlaying,
    positionSec,
    lyrics,
    timerSeconds,
    timerRunning,
    micMuted,
    callActive,
    callSeconds,
    activeNotification,
    statusBanner,
    onExpand,
    onCollapse,
    onTogglePin,
    onSelectTab,
    onOpenSettings,
  } = props;

  const hoverOutTimerRef = useRef<number | null>(null);
  const [panelMounted, setPanelMounted] = useState(isExpanded);

  useEffect(() => {
    if (isExpanded) {
      setPanelMounted(true);
    } else {
      const t = window.setTimeout(() => setPanelMounted(false), 150);
      return () => window.clearTimeout(t);
    }
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      if (hoverOutTimerRef.current !== null) {
        window.clearTimeout(hoverOutTimerRef.current);
      }
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverOutTimerRef.current !== null) {
      window.clearTimeout(hoverOutTimerRef.current);
      hoverOutTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearHoverTimer();
    if (!isExpanded) {
      onExpand();
    }
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
    if (!isPinned) {
      hoverOutTimerRef.current = window.setTimeout(() => {
        onCollapse();
      }, settings.hoverOutDelayMs);
    }
  };

  const handlePillDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    clearHoverTimer();
    onSelectTab('shelf');
    if (!isExpanded) {
      onExpand();
    }
  };

  const activeLyric = getActiveLyricLine(lyrics, positionSec * 1000).line;

  const renderPillContent = () => {
    if (activeNotification) {
      return (
        <span className="flex items-center gap-1.5 text-[11px] text-white truncate px-2">
          <Bell className="w-3 h-3 text-amber-300 shrink-0" />
          <span className="truncate font-medium">{activeNotification.title}</span>
        </span>
      );
    }

    if (statusBanner) {
      return (
        <span className="text-[11px] font-medium text-white truncate px-2">
          {statusBanner}
        </span>
      );
    }

    if (timerRunning) {
      return (
        <span className="flex items-center justify-between w-full px-3 text-[11px] font-mono tabular-nums text-white">
          <span className="text-[#9A9A9A] text-[10px]">Focus</span>
          <span>{formatDuration(timerSeconds)}</span>
        </span>
      );
    }

    if (callActive) {
      return (
        <span className="flex items-center justify-between w-full px-3 text-[11px] font-mono tabular-nums text-emerald-300">
          <span className="text-[10px]">Call</span>
          <span>{formatDuration(callSeconds)}</span>
        </span>
      );
    }

    if (isPlaying && settings.pillDisplayMode === 'lyrics') {
      return (
        <span className="flex items-center gap-2 px-2.5 w-full min-w-0">
          <span className="flex items-end gap-[2px] h-2.5 shrink-0" aria-hidden="true">
            <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
            <span className="w-[2px] h-2.5 bg-white/80 rounded-full" />
            <span className="w-[2px] h-1.5 bg-white/60 rounded-full" />
          </span>
          <span className="text-[11px] text-white truncate">
            {activeLyric ? activeLyric.text : props.track.title}
          </span>
        </span>
      );
    }

    if (micMuted) {
      return (
        <span className="flex items-center justify-between w-full px-3 text-[11px] text-white">
          <MicOff className="w-3 h-3 text-red-400 shrink-0" />
          <span className="font-mono tabular-nums text-[11px]">
            {formatClock(now)}
          </span>
        </span>
      );
    }

    if (settings.pillDisplayMode === 'clock' || settings.pillDisplayMode === 'lyrics') {
      return (
        <span className="flex items-center justify-between w-full px-3 text-[11px]">
          <span className="font-medium text-white">MyNotch</span>
          <span className="font-mono tabular-nums text-[#9A9A9A]">
            {formatClock(now)}
          </span>
        </span>
      );
    }

    return (
      <span className="flex items-center justify-center w-full">
        <span className="w-2 h-2 rounded-full bg-[#181818] border border-[#262626]" />
      </span>
    );
  };

  return (
    <div
      data-testid="notch-root"
      data-expanded={isExpanded ? 'true' : 'false'}
      data-hidden-fullscreen={isHiddenFullscreen ? 'true' : 'false'}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDragOver={handlePillDragOver}
      className={`fixed top-3 left-1/2 -translate-x-1/2 z-40 transition-[transform,opacity] duration-150 ${
        isHiddenFullscreen
          ? 'opacity-0 -translate-y-4 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Collapsed Capsule Pill (150x30, #000000) */}
      {!isExpanded && (
        <button
          type="button"
          onClick={onExpand}
          aria-expanded={false}
          aria-label="Expand MyNotch island"
          data-testid="notch-pill"
          className="w-[150px] h-[30px] rounded-full bg-[#000000] border border-[#1A1A1A] flex items-center justify-center shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-white transition-transform duration-150 hover:scale-[1.03]"
        >
          {renderPillContent()}
        </button>
      )}

      {/* Expanded Island Panel (380x210, #0A0A0A, #1A1A1A border, radius 24) */}
      {panelMounted && (
        <div
          role="region"
          aria-label="MyNotch expanded island"
          data-testid="notch-expanded"
          style={{
            transitionTimingFunction: isExpanded
              ? 'cubic-bezier(0.16, 1, 0.3, 1)'
              : 'ease-in',
            transitionDuration: isExpanded ? '120ms' : '140ms',
          }}
          className={`w-[380px] max-w-[calc(100vw-24px)] h-[210px] rounded-[24px] border border-[#1A1A1A] text-white p-3.5 flex flex-col gap-2.5 shadow-2xl origin-top transition-[transform,opacity] ${
            settings.dwmBackdropBlur
              ? 'bg-[#0A0A0A]/92 backdrop-blur-xl'
              : 'bg-[#0A0A0A]'
          } ${
            isExpanded
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-95 pointer-events-none hidden'
          }`}
        >
          {/* Island Header: Tabs + Pin + Settings */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <nav
              aria-label="Island modules"
              className="flex items-center gap-0.5 bg-[#121212] border border-[#1A1A1A] rounded-full p-0.5 overflow-x-auto"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-white text-black'
                      : 'text-[#9A9A9A] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onTogglePin}
                aria-pressed={isPinned}
                aria-label={isPinned ? 'Unpin island' : 'Pin island open'}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  isPinned
                    ? 'bg-white text-black'
                    : 'text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A]'
                }`}
              >
                {isPinned ? (
                  <PinOff className="w-3 h-3" />
                ) : (
                  <Pin className="w-3 h-3" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open MyNotch settings"
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
              >
                <Settings className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Active Module Body */}
          <div className="flex-1 min-h-0">
            {activeTab === 'controls' && (
              <ControlsPanel
                volume={props.volume}
                muted={props.muted}
                brightness={props.brightness}
                wifiEnabled={props.wifiEnabled}
                bluetoothEnabled={props.bluetoothEnabled}
                nightLight={props.nightLight}
                focusAssist={props.focusAssist}
                powerMode={props.powerMode}
                onVolumeChange={props.onVolumeChange}
                onToggleMute={props.onToggleMute}
                onBrightnessChange={props.onBrightnessChange}
                onToggleWifi={props.onToggleWifi}
                onToggleBluetooth={props.onToggleBluetooth}
                onToggleNightLight={props.onToggleNightLight}
                onToggleFocusAssist={props.onToggleFocusAssist}
                onCyclePowerMode={props.onCyclePowerMode}
              />
            )}

            {activeTab === 'media' && (
              <MediaPanel
                track={props.track}
                isPlaying={props.isPlaying}
                positionSec={props.positionSec}
                lyrics={props.lyrics}
                albumArtUrl={props.albumArtUrl}
                onTogglePlay={props.onTogglePlay}
                onPrevTrack={props.onPrevTrack}
                onNextTrack={props.onNextTrack}
                onSeek={props.onSeekMedia}
              />
            )}

            {activeTab === 'shelf' && (
              <ShelfPanel
                clipboardItems={props.clipboardItems}
                vaultLocked={props.vaultLocked}
                shelfFiles={props.shelfFiles}
                onAddClipboard={props.onAddClipboard}
                onTogglePinClipboard={props.onTogglePinClipboard}
                onDeleteClipboard={props.onDeleteClipboard}
                onCopyClipboard={props.onCopyClipboard}
                onToggleVaultLock={props.onToggleVaultLock}
                onAddShelfFiles={props.onAddShelfFiles}
                onRemoveShelfFile={props.onRemoveShelfFile}
                onOpenQrTransfer={props.onOpenQrTransfer}
              />
            )}

            {activeTab === 'focus' && (
              <FocusPanel
                timerSeconds={props.timerSeconds}
                timerRunning={props.timerRunning}
                reminders={props.reminders}
                widgetPinned={props.widgetPinned}
                onToggleTimer={props.onToggleTimer}
                onResetTimer={props.onResetTimer}
                onToggleReminder={props.onToggleReminder}
                onAddReminder={props.onAddReminder}
                onTogglePinWidget={props.onTogglePinWidget}
              />
            )}

            {activeTab === 'tools' && (
              <ToolsPanel
                micMuted={props.micMuted}
                callActive={props.callActive}
                callSeconds={props.callSeconds}
                colorPickerActive={props.colorPickerActive}
                lastPickedColor={props.lastPickedColor}
                onToggleMicMute={props.onToggleMicMute}
                onToggleCallTimer={props.onToggleCallTimer}
                onActivateColorPicker={props.onActivateColorPicker}
                onCaptureSnip={props.onCaptureSnip}
                onTriggerNotification={props.onTriggerNotification}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

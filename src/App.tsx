import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ClipboardEntry,
  IslandTab,
  MirroredNotification,
  NotchSettings,
  PowerMode,
  ReminderItem,
  ShelfFile,
} from './types/notch';
import {
  DEFAULT_SETTINGS,
  DESKTOP_SAMPLE_FILES,
  INITIAL_CLIPBOARD,
  INITIAL_REMINDERS,
  INITIAL_SHELF_FILES,
  TRACKS,
  WALLPAPER_SAMPLE_SWATCHES,
} from './data/seedData';
import { nextPowerMode, parseLrc } from './utils/notchLogic';
import { audioEngine } from './utils/audioEngine';
import { NotchIsland } from './components/NotchIsland';
import { DesktopStage } from './components/DesktopStage';
import { SettingsModal } from './components/SettingsModal';
import { QrTransferModal } from './components/QrTransferModal';

const WALLPAPER_URL = '/src/assets/images/desktop_wallpaper_1796623229151.jpg';
const ALBUM_ART_URL = '/src/assets/images/album_art_cover_1796623229274.jpg';

const SAMPLE_NOTIFICATIONS: Omit<MirroredNotification, 'id' | 'timestamp'>[] = [
  {
    app: 'Calendar',
    title: 'Design sync starts in 10 min',
    body: 'Room 4B · Klara Vance',
  },
  {
    app: 'Mail',
    title: 'Build 0.8.4 artifacts uploaded',
    body: 'Windows x64 signed package ready',
  },
  {
    app: 'System',
    title: 'Headphones connected',
    body: 'Bluetooth audio · 82% battery',
  },
];

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [activeTab, setActiveTab] = useState<IslandTab>('controls');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrSeed, setQrSeed] = useState(104729);
  const [fullscreenActive, setFullscreenActive] = useState(false);

  const [settings, setSettings] = useState<NotchSettings>(DEFAULT_SETTINGS);

  // Quick controls state
  const [volume, setVolume] = useState(72);
  const [muted, setMuted] = useState(false);
  const [brightness, setBrightness] = useState(92);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [nightLight, setNightLight] = useState(false);
  const [focusAssist, setFocusAssist] = useState(false);
  const [powerMode, setPowerMode] = useState<PowerMode>('Balanced');

  // Media state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(0);

  // Clipboard & File Shelf state
  const [clipboardItems, setClipboardItems] =
    useState<ClipboardEntry[]>(INITIAL_CLIPBOARD);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [shelfFiles, setShelfFiles] =
    useState<ShelfFile[]>(INITIAL_SHELF_FILES);

  // Focus Timer, Reminders & Widget
  const [timerSeconds, setTimerSeconds] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);
  const [reminders, setReminders] =
    useState<ReminderItem[]>(INITIAL_REMINDERS);
  const [widgetPinned, setWidgetPinned] = useState(false);

  // Tools & Notifications
  const [micMuted, setMicMuted] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [colorPickerActive, setColorPickerActive] = useState(false);
  const [lastPickedColor, setLastPickedColor] = useState('#0A0A0A');
  const [activeNotification, setActiveNotification] =
    useState<MirroredNotification | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const notifIndexRef = useRef(0);
  const bannerTimerRef = useRef<number | null>(null);
  const notifTimerRef = useRef<number | null>(null);

  const currentTrack = TRACKS[trackIndex];
  const parsedLyrics = useMemo(
    () => parseLrc(currentTrack.lrc),
    [currentTrack.lrc],
  );

  const showStatus = useCallback((message: string) => {
    setStatusBanner(message);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setStatusBanner(null);
    }, 2200);
  }, []);

  // Clock tick
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Media playback tick + Web Audio sync
  useEffect(() => {
    if (isPlaying) {
      audioEngine.start(currentTrack.baseFreqHz, volume, muted);
    } else {
      audioEngine.stop();
    }
    return () => {
      audioEngine.stop();
    };
  }, [isPlaying, currentTrack.baseFreqHz]);

  useEffect(() => {
    audioEngine.setVolume(volume, muted);
  }, [volume, muted]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPositionSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          setTrackIndex((idx) => (idx + 1) % TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.durationSec]);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showStatus('Focus session complete');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, showStatus]);

  // Call timer tick
  useEffect(() => {
    if (!callActive) return;
    const id = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [callActive]);

  // Global keyboard shortcuts (Ctrl+Alt+M mic mute, Ctrl+Alt+C color picker, Escape collapse)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (qrOpen) {
          setQrOpen(false);
        } else if (colorPickerActive) {
          setColorPickerActive(false);
        } else if (fullscreenActive) {
          setFullscreenActive(false);
        } else if (isExpanded) {
          setIsPinned(false);
          setIsExpanded(false);
        }
        return;
      }

      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setMicMuted((prev) => {
          const next = !prev;
          showStatus(next ? 'Mic muted' : 'Mic unmuted');
          return next;
        });
      }

      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setColorPickerActive((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    settingsOpen,
    qrOpen,
    colorPickerActive,
    fullscreenActive,
    isExpanded,
    showStatus,
  ]);

  const handleAddClipboard = useCallback((content: string) => {
    const kind = content.startsWith('http')
      ? 'link'
      : /^#[0-9A-Fa-f]{6}$/.test(content)
        ? 'color'
        : 'text';
    setClipboardItems((prev) => [
      {
        id: `clip-${Date.now()}`,
        kind,
        content,
        pinned: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  }, []);

  const handleCopyClipboard = useCallback(
    (content: string) => {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(content).catch(() => {});
      }
      showStatus('Copied to clipboard');
    },
    [showStatus],
  );

  const handleTriggerNotification = useCallback(() => {
    if (focusAssist) {
      showStatus('Notification silenced (Focus)');
      return;
    }
    const sample =
      SAMPLE_NOTIFICATIONS[
        notifIndexRef.current % SAMPLE_NOTIFICATIONS.length
      ];
    notifIndexRef.current += 1;
    setActiveNotification({
      id: `notif-${Date.now()}`,
      ...sample,
      timestamp: Date.now(),
    });
    if (notifTimerRef.current !== null) {
      window.clearTimeout(notifTimerRef.current);
    }
    notifTimerRef.current = window.setTimeout(() => {
      setActiveNotification(null);
    }, 3200);
  }, [focusAssist, showStatus]);

  const handleStageFile = useCallback(
    (file: ShelfFile) => {
      setShelfFiles((prev) => [
        { ...file, id: `shelf-${Date.now()}`, addedAt: Date.now() },
        ...prev,
      ]);
      setActiveTab('shelf');
      setIsExpanded(true);
      showStatus(`Staged ${file.name}`);
    },
    [showStatus],
  );

  const handlePickColor = useCallback(
    (hex: string) => {
      setLastPickedColor(hex);
      setColorPickerActive(false);
      handleAddClipboard(hex);
      handleCopyClipboard(hex);
      showStatus(`Picked ${hex}`);
    },
    [handleAddClipboard, handleCopyClipboard, showStatus],
  );

  const handleCaptureSnip = useCallback(() => {
    const snipFile: ShelfFile = {
      id: `snip-${Date.now()}`,
      name: `Screenshot_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.png`,
      sizeBytes: 148_200,
      mimeType: 'image/png',
      addedAt: Date.now(),
    };
    setShelfFiles((prev) => [snipFile, ...prev]);
    setActiveTab('shelf');
    showStatus('Snip saved to File Shelf');
  }, [showStatus]);

  const handleResetAll = useCallback(() => {
    setIsPlaying(false);
    setPositionSec(0);
    setTrackIndex(0);
    setVolume(72);
    setMuted(false);
    setBrightness(92);
    setNightLight(false);
    setFocusAssist(false);
    setWifiEnabled(true);
    setBluetoothEnabled(true);
    setPowerMode('Balanced');
    setClipboardItems(INITIAL_CLIPBOARD);
    setShelfFiles(INITIAL_SHELF_FILES);
    setReminders(INITIAL_REMINDERS);
    setTimerRunning(false);
    setTimerSeconds(1500);
    setMicMuted(false);
    setCallActive(false);
    setCallSeconds(0);
    setWidgetPinned(false);
    setFullscreenActive(false);
    setSettings(DEFAULT_SETTINGS);
    showStatus('Workspace reset');
  }, [showStatus]);

  return (
    <>
      <NotchIsland
        isExpanded={isExpanded}
        isPinned={isPinned}
        isHiddenFullscreen={fullscreenActive && settings.autoHideFullscreen}
        activeTab={activeTab}
        settings={settings}
        now={now}
        volume={volume}
        muted={muted}
        brightness={brightness}
        wifiEnabled={wifiEnabled}
        bluetoothEnabled={bluetoothEnabled}
        nightLight={nightLight}
        focusAssist={focusAssist}
        powerMode={powerMode}
        track={currentTrack}
        isPlaying={isPlaying}
        positionSec={positionSec}
        lyrics={parsedLyrics}
        albumArtUrl={ALBUM_ART_URL}
        clipboardItems={clipboardItems}
        vaultLocked={vaultLocked}
        shelfFiles={shelfFiles}
        timerSeconds={timerSeconds}
        timerRunning={timerRunning}
        reminders={reminders}
        widgetPinned={widgetPinned}
        micMuted={micMuted}
        callActive={callActive}
        callSeconds={callSeconds}
        colorPickerActive={colorPickerActive}
        lastPickedColor={lastPickedColor}
        activeNotification={activeNotification}
        statusBanner={statusBanner}
        onExpand={() => setIsExpanded(true)}
        onCollapse={() => {
          setIsPinned(false);
          setIsExpanded(false);
        }}
        onTogglePin={() => {
          setIsPinned((prev) => {
            const next = !prev;
            if (next) setIsExpanded(true);
            return next;
          });
        }}
        onSelectTab={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
        onVolumeChange={(v) => {
          setMuted(false);
          setVolume(v);
        }}
        onToggleMute={() => setMuted((prev) => !prev)}
        onBrightnessChange={setBrightness}
        onToggleWifi={() => setWifiEnabled((prev) => !prev)}
        onToggleBluetooth={() => setBluetoothEnabled((prev) => !prev)}
        onToggleNightLight={() => setNightLight((prev) => !prev)}
        onToggleFocusAssist={() => setFocusAssist((prev) => !prev)}
        onCyclePowerMode={() => setPowerMode((prev) => nextPowerMode(prev))}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onPrevTrack={() => {
          setPositionSec(0);
          setTrackIndex((idx) => (idx - 1 + TRACKS.length) % TRACKS.length);
        }}
        onNextTrack={() => {
          setPositionSec(0);
          setTrackIndex((idx) => (idx + 1) % TRACKS.length);
        }}
        onSeekMedia={setPositionSec}
        onAddClipboard={handleAddClipboard}
        onTogglePinClipboard={(id) =>
          setClipboardItems((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, pinned: !item.pinned } : item,
            ),
          )
        }
        onDeleteClipboard={(id) =>
          setClipboardItems((prev) => prev.filter((item) => item.id !== id))
        }
        onCopyClipboard={handleCopyClipboard}
        onToggleVaultLock={() => setVaultLocked((prev) => !prev)}
        onAddShelfFiles={(files) =>
          setShelfFiles((prev) => [...files, ...prev])
        }
        onRemoveShelfFile={(id) =>
          setShelfFiles((prev) => prev.filter((f) => f.id !== id))
        }
        onOpenQrTransfer={() => {
          setQrSeed(Date.now());
          setQrOpen(true);
        }}
        onToggleTimer={() => setTimerRunning((prev) => !prev)}
        onResetTimer={(sec) => {
          setTimerRunning(false);
          setTimerSeconds(sec);
        }}
        onToggleReminder={(id) =>
          setReminders((prev) =>
            prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
          )
        }
        onAddReminder={(title) =>
          setReminders((prev) => [
            ...prev,
            {
              id: `rem-${Date.now()}`,
              title,
              timeLabel: `${String(now.getHours()).padStart(2, '0')}:${String(
                now.getMinutes(),
              ).padStart(2, '0')}`,
              done: false,
            },
          ])
        }
        onTogglePinWidget={() => setWidgetPinned((prev) => !prev)}
        onToggleMicMute={() =>
          setMicMuted((prev) => {
            const next = !prev;
            showStatus(next ? 'Mic muted' : 'Mic unmuted');
            return next;
          })
        }
        onToggleCallTimer={() =>
          setCallActive((prev) => {
            if (!prev) setCallSeconds(0);
            return !prev;
          })
        }
        onActivateColorPicker={() => {
          setColorPickerActive(true);
          setIsPinned(false);
          setIsExpanded(false);
        }}
        onCaptureSnip={handleCaptureSnip}
        onTriggerNotification={handleTriggerNotification}
      />

      <DesktopStage
        wallpaperUrl={WALLPAPER_URL}
        now={now}
        brightness={brightness}
        nightLight={nightLight}
        wifiEnabled={wifiEnabled}
        volume={volume}
        muted={muted}
        micMuted={micMuted}
        isExpanded={isExpanded}
        isPinned={isPinned}
        widgetPinned={widgetPinned}
        colorPickerActive={colorPickerActive}
        fullscreenActive={fullscreenActive}
        settings={settings}
        sampleFiles={DESKTOP_SAMPLE_FILES}
        swatches={WALLPAPER_SAMPLE_SWATCHES}
        onStageFile={handleStageFile}
        onPickColor={handlePickColor}
        onCancelColorPicker={() => setColorPickerActive(false)}
        onToggleExpand={() => setIsExpanded((prev) => !prev)}
        onOpenIslandTab={(tab) => {
          setActiveTab(tab);
          setIsExpanded(true);
        }}
        onTogglePin={() => {
          setIsPinned((prev) => {
            const next = !prev;
            if (next) setIsExpanded(true);
            return next;
          });
        }}
        onTriggerNotification={handleTriggerNotification}
        onToggleFullscreen={() => setFullscreenActive((prev) => !prev)}
        onOpenSettings={() => setSettingsOpen(true)}
        onResetAll={handleResetAll}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onClose={() => setSettingsOpen(false)}
      />

      <QrTransferModal
        open={qrOpen}
        files={shelfFiles}
        sessionSeed={qrSeed}
        onCopyLink={handleCopyClipboard}
        onClose={() => setQrOpen(false)}
      />
    </>
  );
}

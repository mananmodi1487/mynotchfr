export type IslandTab = 'controls' | 'media' | 'shelf' | 'focus' | 'tools';

export type PowerMode = 'Balanced' | 'Best Performance' | 'Power Saver';

export type PillDisplayMode = 'lyrics' | 'clock' | 'timer' | 'minimal';

export interface LyricLine {
  timeMs: number;
  text: string;
}

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  baseFreqHz: number;
  lrc: string;
}

export interface ClipboardEntry {
  id: string;
  kind: 'text' | 'link' | 'color' | 'file';
  content: string;
  pinned: boolean;
  createdAt: number;
}

export interface ShelfFile {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  addedAt: number;
  previewText?: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  timeLabel: string;
  done: boolean;
}

export interface MirroredNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  timestamp: number;
}

export interface NotchSettings {
  hoverOutDelayMs: number;
  autoHideFullscreen: boolean;
  pillDisplayMode: PillDisplayMode;
  dwmBackdropBlur: boolean;
  showWeatherInWidget: boolean;
  nightLightWarmth: number;
}

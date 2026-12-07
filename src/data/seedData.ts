import type {
  ClipboardEntry,
  MediaTrack,
  NotchSettings,
  ReminderItem,
  ShelfFile,
} from '../types/notch';

export const DEFAULT_SETTINGS: NotchSettings = {
  hoverOutDelayMs: 300,
  autoHideFullscreen: true,
  pillDisplayMode: 'lyrics',
  dwmBackdropBlur: true,
  showWeatherInWidget: true,
  nightLightWarmth: 36,
};

export const TRACKS: MediaTrack[] = [
  {
    id: 'obsidian-drift',
    title: 'Obsidian Drift',
    artist: 'Klara Vance',
    album: 'Nocturne Sessions',
    durationSec: 184,
    baseFreqHz: 220,
    lrc: `[00:00.00] Soft sodium light across the glass
[00:04.50] Rain traces down the silver frame
[00:09.50] Everything settles into quiet motion
[00:15.00] Midnight traffic hums below the ridge
[00:21.00] Hold the stillness till the morning breaks
[00:28.00] Counting signals in the amber glow`,
  },
  {
    id: 'quartz-meridian',
    title: 'Quartz Meridian',
    artist: 'Taro Nishimura',
    album: 'Tokyo Field Notes',
    durationSec: 212,
    baseFreqHz: 261.63,
    lrc: `[00:00.00] Clear morning over Shinjuku west
[00:05.00] Steel rails humming through the cold air
[00:10.50] Coffee steaming by the corner window
[00:16.50] Step by step the city wakes in rhythm
[00:23.00] Horizon lines in pale cobalt blue`,
  },
  {
    id: 'solar-harbor',
    title: 'Solar Harbor',
    artist: 'Maren Lindqvist',
    album: 'Nordic Telemetry',
    durationSec: 165,
    baseFreqHz: 196,
    lrc: `[00:00.00] Quiet water by the northern pier
[00:04.00] Wind carries salt and distant bells
[00:09.00] Lanterns flicker on the timber hull
[00:14.50] Open sky turns copper at the edge
[00:20.00] Drift home beneath the winter stars`,
  },
];

export const INITIAL_CLIPBOARD: ClipboardEntry[] = [
  {
    id: 'clip-1',
    kind: 'link',
    content: 'https://github.com/mynotch/desktop-spec',
    pinned: true,
    createdAt: 1796623000000,
  },
  {
    id: 'clip-2',
    kind: 'color',
    content: '#0A0A0A',
    pinned: false,
    createdAt: 1796622800000,
  },
  {
    id: 'clip-3',
    kind: 'text',
    content: 'dotnet build src/MyNotch/MyNotch.csproj -c Release',
    pinned: false,
    createdAt: 1796622600000,
  },
];

export const INITIAL_SHELF_FILES: ShelfFile[] = [
  {
    id: 'shelf-1',
    name: 'MyNotch_Design_Tokens.json',
    sizeBytes: 1840,
    mimeType: 'application/json',
    addedAt: 1796622900000,
    previewText: '{"pill":"#000000","surface":"#0A0A0A","border":"#1A1A1A","radius":24}',
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-1',
    title: 'Review release checklist',
    timeLabel: '10:30',
    done: false,
  },
  {
    id: 'rem-2',
    title: 'Sync design tokens with team',
    timeLabel: '14:00',
    done: false,
  },
];

export const DESKTOP_SAMPLE_FILES: ShelfFile[] = [
  {
    id: 'desk-1',
    name: 'Project_Brief.txt',
    sizeBytes: 4210,
    mimeType: 'text/plain',
    addedAt: 1796622000000,
    previewText: 'MyNotch architecture notes and event-driven module boundaries.',
  },
  {
    id: 'desk-2',
    name: 'Release_Notes.md',
    sizeBytes: 2940,
    mimeType: 'text/markdown',
    addedAt: 1796621500000,
    previewText: '# MyNotch v1.0\n- Capsule pill 150x30\n- Hardware quick controls',
  },
  {
    id: 'desk-3',
    name: 'Theme_Palette.json',
    sizeBytes: 980,
    mimeType: 'application/json',
    addedAt: 1796621000000,
    previewText: '{"background":"#0A0A0A","border":"#1A1A1A","text":"#FFFFFF"}',
  },
];

export const WALLPAPER_SAMPLE_SWATCHES = [
  { label: 'Obsidian Pill', hex: '#000000' },
  { label: 'Expanded Surface', hex: '#0A0A0A' },
  { label: 'Anodized Slate', hex: '#1E242E' },
  { label: 'Steel Rim Light', hex: '#6F7D91' },
  { label: 'Warm Amber Vinyl', hex: '#D48A3B' },
];

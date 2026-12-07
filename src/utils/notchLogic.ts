import type { ClipboardEntry, LyricLine, PowerMode } from '../types/notch';

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClock(date: Date, includeSeconds = false): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  if (!includeSeconds) {
    return `${hours}:${mins}`;
  }
  const secs = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${mins}:${secs}`;
}

export function formatTimeZoneClock(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(date);
  } catch {
    return formatClock(date);
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function parseLrc(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const pattern = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)/;

  for (const rawLine of lrc.split('\n')) {
    const match = rawLine.trim().match(pattern);
    if (!match) continue;
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const fracRaw = match[3] ?? '0';
    const millis = Number(fracRaw.padEnd(3, '0').slice(0, 3));
    const text = match[4].trim();
    if (!text) continue;
    lines.push({
      timeMs: minutes * 60_000 + seconds * 1_000 + millis,
      text,
    });
  }

  return lines.sort((a, b) => a.timeMs - b.timeMs);
}

export function getActiveLyricLine(
  lines: LyricLine[],
  positionMs: number,
): { index: number; line: LyricLine | null } {
  if (lines.length === 0) {
    return { index: -1, line: null };
  }

  let activeIndex = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].timeMs <= positionMs) {
      activeIndex = i;
    } else {
      break;
    }
  }

  return {
    index: activeIndex,
    line: activeIndex >= 0 ? lines[activeIndex] : null,
  };
}

export function computeDisplayFilter(
  brightness: number,
  nightLight: boolean,
  warmth = 35,
): string {
  const clampedBrightness = Math.min(100, Math.max(25, brightness));
  const brightnessFactor = (0.35 + (clampedBrightness / 100) * 0.65).toFixed(2);
  if (!nightLight) {
    return `brightness(${brightnessFactor})`;
  }
  const clampedWarmth = Math.min(80, Math.max(10, warmth));
  const sepia = (clampedWarmth / 100).toFixed(2);
  return `brightness(${brightnessFactor}) sepia(${sepia}) saturate(1.12)`;
}

export function sortAndFilterClipboard(
  items: ClipboardEntry[],
  query: string,
): ClipboardEntry[] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter((item) => item.content.toLowerCase().includes(q))
    : items.slice();

  return filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt - a.createdAt;
  });
}

export function maskClipboardContent(content: string, locked: boolean): string {
  if (!locked) return content;
  if (content.length <= 4) return '••••';
  return `${content.slice(0, 2)}${'•'.repeat(Math.min(14, content.length - 4))}${content.slice(-2)}`;
}

export function nextPowerMode(current: PowerMode): PowerMode {
  if (current === 'Balanced') return 'Best Performance';
  if (current === 'Best Performance') return 'Power Saver';
  return 'Balanced';
}

export function generateEphemeralKey(seed: number): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let value = Math.abs(Math.floor(seed)) || 424242;
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    value = (value * 1664525 + 1013904223) >>> 0;
    out += alphabet[value % alphabet.length];
    if (i === 3) out += '-';
  }
  return out;
}

export function generateQrMatrix(payload: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[r0 + r][c0 + c] = border || inner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      if (r === 6 || c === 6) {
        matrix[r][c] = (r + c) % 2 === 0;
        continue;
      }

      hash = (Math.imul(hash ^ (r * 31 + c), 1103515245) + 12345) >>> 0;
      matrix[r][c] = (hash & 1) === 1;
    }
  }

  return matrix;
}

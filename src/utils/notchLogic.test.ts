import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDisplayFilter,
  formatClock,
  formatDuration,
  formatFileSize,
  formatTimeZoneClock,
  generateEphemeralKey,
  generateQrMatrix,
  getActiveLyricLine,
  maskClipboardContent,
  nextPowerMode,
  parseLrc,
  sortAndFilterClipboard,
} from './notchLogic';

test('formatDuration formats mm:ss with zero padding', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(1500), '25:00');
  assert.equal(formatDuration(-10), '00:00');
});

test('formatClock formats 24h time with optional seconds', () => {
  const sample = new Date(2026, 0, 1, 9, 4, 7);
  assert.equal(formatClock(sample), '09:04');
  assert.equal(formatClock(sample, true), '09:04:07');
});

test('formatTimeZoneClock formats deterministic UTC instant in Tokyo and London', () => {
  const utcInstant = new Date('2026-06-01T06:00:00.000Z');
  assert.equal(formatTimeZoneClock(utcInstant, 'Asia/Tokyo'), '15:00');
  assert.equal(formatTimeZoneClock(utcInstant, 'Europe/London'), '07:00');
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2_621_440), '2.5 MB');
});

test('parseLrc and getActiveLyricLine resolve synced lyrics accurately', () => {
  const lrc = `[00:02.00] First line\n[00:06.50] Second line\n[00:12.00] Third line`;
  const lines = parseLrc(lrc);
  assert.equal(lines.length, 3);
  assert.equal(lines[1].timeMs, 6500);

  assert.equal(getActiveLyricLine(lines, 1000).line, null);
  assert.equal(getActiveLyricLine(lines, 2000).line?.text, 'First line');
  assert.equal(getActiveLyricLine(lines, 8000).index, 1);
  assert.equal(getActiveLyricLine(lines, 15000).line?.text, 'Third line');
});

test('computeDisplayFilter applies brightness and optional night light sepia', () => {
  assert.equal(computeDisplayFilter(100, false), 'brightness(1.00)');
  assert.equal(computeDisplayFilter(50, false), 'brightness(0.68)');
  assert.equal(
    computeDisplayFilter(80, true, 40),
    'brightness(0.87) sepia(0.40) saturate(1.12)',
  );
});

test('sortAndFilterClipboard keeps pinned items first and filters by query', () => {
  const items = [
    { id: '1', kind: 'text' as const, content: 'alpha note', pinned: false, createdAt: 300 },
    { id: '2', kind: 'link' as const, content: 'https://github.com/mynotch', pinned: true, createdAt: 100 },
    { id: '3', kind: 'color' as const, content: '#0A0A0A', pinned: false, createdAt: 200 },
  ];

  const sorted = sortAndFilterClipboard(items, '');
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['2', '1', '3'],
  );

  const filtered = sortAndFilterClipboard(items, 'github');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '2');
});

test('maskClipboardContent masks when vault is locked', () => {
  assert.equal(maskClipboardContent('secret-token', false), 'secret-token');
  assert.equal(maskClipboardContent('secret-token', true), 'se••••••••en');
  assert.equal(maskClipboardContent('abc', true), '••••');
});

test('nextPowerMode cycles through all three Windows power profiles', () => {
  assert.equal(nextPowerMode('Balanced'), 'Best Performance');
  assert.equal(nextPowerMode('Best Performance'), 'Power Saver');
  assert.equal(nextPowerMode('Power Saver'), 'Balanced');
});

test('generateQrMatrix creates 21x21 matrix with finder corners and deterministic key', () => {
  const qr = generateQrMatrix('http://192.168.1.24:5180/drop?k=ABCD-1234', 21);
  assert.equal(qr.length, 21);
  assert.equal(qr[0].length, 21);
  assert.equal(qr[0][0], true);
  assert.equal(qr[3][3], true);
  assert.equal(qr[1][1], false);

  const key = generateEphemeralKey(12345);
  assert.match(key, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
});

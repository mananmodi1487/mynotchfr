import { useState } from 'react';
import { Disc3, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { LyricLine, MediaTrack } from '../../types/notch';
import { formatDuration, getActiveLyricLine } from '../../utils/notchLogic';

interface MediaPanelProps {
  track: MediaTrack;
  isPlaying: boolean;
  positionSec: number;
  lyrics: LyricLine[];
  albumArtUrl: string;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (sec: number) => void;
}

export function MediaPanel({
  track,
  isPlaying,
  positionSec,
  lyrics,
  albumArtUrl,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
}: MediaPanelProps) {
  const [imgError, setImgError] = useState(false);
  const { index: activeIdx, line: activeLine } = getActiveLyricLine(
    lyrics,
    positionSec * 1000,
  );
  const nextLine =
    activeIdx >= 0 && activeIdx + 1 < lyrics.length
      ? lyrics[activeIdx + 1]
      : lyrics[0] && activeIdx === -1
        ? lyrics[0]
        : null;

  return (
    <div className="flex flex-col justify-between h-full gap-2">
      {/* Track header + playback buttons */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#1A1A1A] bg-[#141414] shrink-0 flex items-center justify-center">
            {!imgError ? (
              <img
                src={albumArtUrl}
                alt={`${track.title} album art`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Disc3 className="w-5 h-5 text-[#9A9A9A]" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-white truncate">
              {track.title}
            </div>
            <div className="text-[11px] text-[#9A9A9A] truncate">
              {track.artist} · {track.album}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPrevTrack}
            aria-label="Previous track"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause media' : 'Play media'}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Next track"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#1A1A1A] transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Synced Lyrics Box */}
      <div className="rounded-xl bg-[#111111] border border-[#1A1A1A] px-3 py-2 flex flex-col justify-center min-h-[46px]">
        <div
          className="text-[12px] font-medium text-white truncate"
          data-testid="active-lyric-line"
        >
          {activeLine ? activeLine.text : 'Instrumental intro'}
        </div>
        <div className="text-[11px] text-[#9A9A9A] truncate mt-0.5">
          {nextLine ? nextLine.text : 'End of synced lyrics'}
        </div>
      </div>

      {/* Seek Scrubber */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono tabular-nums text-[#9A9A9A] w-8 shrink-0">
          {formatDuration(positionSec)}
        </span>
        <input
          type="range"
          min={0}
          max={track.durationSec}
          value={positionSec}
          aria-label="Seek media position"
          onChange={(e) => onSeek(Number(e.target.value))}
          className="w-full h-1 bg-[#1A1A1A] rounded-full appearance-none cursor-pointer accent-white"
        />
        <span className="text-[10px] font-mono tabular-nums text-[#9A9A9A] w-8 text-right shrink-0">
          {formatDuration(track.durationSec)}
        </span>
      </div>
    </div>
  );
}

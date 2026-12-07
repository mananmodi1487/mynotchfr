import { useState } from 'react';
import { Check, LayoutGrid, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { ReminderItem } from '../../types/notch';
import { formatDuration } from '../../utils/notchLogic';

interface FocusPanelProps {
  timerSeconds: number;
  timerRunning: boolean;
  reminders: ReminderItem[];
  widgetPinned: boolean;
  onToggleTimer: () => void;
  onResetTimer: (seconds: number) => void;
  onToggleReminder: (id: string) => void;
  onAddReminder: (title: string) => void;
  onTogglePinWidget: () => void;
}

export function FocusPanel({
  timerSeconds,
  timerRunning,
  reminders,
  widgetPinned,
  onToggleTimer,
  onResetTimer,
  onToggleReminder,
  onAddReminder,
  onTogglePinWidget,
}: FocusPanelProps) {
  const [newReminder, setNewReminder] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newReminder.trim();
    if (!trimmed) return;
    onAddReminder(trimmed);
    setNewReminder('');
  };

  return (
    <div className="flex flex-col justify-between h-full gap-2">
      {/* Timer + Desktop Widget Pin Row */}
      <div className="flex items-center justify-between gap-2 bg-[#121212] border border-[#1A1A1A] rounded-xl px-3 py-2">
        <div className="flex items-center gap-2.5">
          <span
            className="text-lg font-mono font-semibold tabular-nums text-white"
            data-testid="focus-timer-display"
          >
            {formatDuration(timerSeconds)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onResetTimer(1500)}
              className="px-1.5 py-0.5 rounded bg-[#1A1A1A] text-[10px] font-mono text-[#9A9A9A] hover:text-white transition-colors"
            >
              25m
            </button>
            <button
              type="button"
              onClick={() => onResetTimer(300)}
              className="px-1.5 py-0.5 rounded bg-[#1A1A1A] text-[10px] font-mono text-[#9A9A9A] hover:text-white transition-colors"
            >
              5m
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={timerRunning ? 'Pause focus timer' : 'Start focus timer'}
            className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-colors"
          >
            {timerRunning ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onResetTimer(1500)}
            aria-label="Reset focus timer"
            className="w-7 h-7 rounded-lg bg-[#1A1A1A] text-[#9A9A9A] hover:text-white flex items-center justify-center transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onTogglePinWidget}
            aria-pressed={widgetPinned}
            aria-label={widgetPinned ? 'Unpin desktop widget' : 'Pin widget to desktop'}
            className={`px-2 h-7 rounded-lg border text-[10px] font-medium flex items-center gap-1 transition-colors duration-75 whitespace-nowrap ${
              widgetPinned
                ? 'bg-white text-black border-white'
                : 'bg-[#161616] text-[#9A9A9A] border-[#1A1A1A] hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span>Widget</span>
          </button>
        </div>
      </div>

      {/* Reminders */}
      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        <div className="flex-1 overflow-y-auto notch-scroll space-y-1 pr-0.5">
          {reminders.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleReminder(item.id)}
              className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-[#121212] border border-[#1A1A1A] hover:border-white/20 text-left transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                    item.done
                      ? 'bg-white border-white text-black'
                      : 'border-[#404040]'
                  }`}
                >
                  {item.done && <Check className="w-2.5 h-2.5" />}
                </span>
                <span
                  className={`text-[11px] truncate ${
                    item.done ? 'line-through text-[#9A9A9A]' : 'text-white'
                  }`}
                >
                  {item.title}
                </span>
              </span>
              <span className="text-[10px] font-mono tabular-nums text-[#9A9A9A] shrink-0">
                {item.timeLabel}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            value={newReminder}
            onChange={(e) => setNewReminder(e.target.value)}
            placeholder="Add reminder..."
            aria-label="New reminder"
            className="flex-1 bg-[#121212] border border-[#1A1A1A] rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-[#666666] focus:outline-none focus:border-white/40"
          />
          <button
            type="submit"
            aria-label="Add reminder"
            className="w-7 h-7 rounded-lg bg-[#1A1A1A] text-white flex items-center justify-center hover:bg-[#262626] transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

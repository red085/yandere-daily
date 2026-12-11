import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import type { ScheduleTask, TaskPriority } from '../types/app';

interface SchedulePanelProps {
  tasks: ScheduleTask[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onAddTask: (task: Omit<ScheduleTask, 'id' | 'completed' | 'createdAt'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  medium: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  low: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
};

export const SchedulePanel: React.FC<SchedulePanelProps> = ({
  tasks,
  selectedDate,
  onSelectDate,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  const dayTasks = tasks
    .filter((t) => t.date === selectedDate)
    .sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));

  const completedCount = dayTasks.filter((t) => t.completed).length;
  const progress = dayTasks.length > 0 ? Math.round((completedCount / dayTasks.length) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      date: selectedDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      priority,
    });
    setTitle('');
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#14101e]/90 p-4 shadow-xl">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-pink-400" />
          <h2 className="text-sm font-semibold tracking-wide text-zinc-100">
            Jadwal &amp; To-Do Harian
          </h2>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => onSelectDate(e.target.value)}
          className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-zinc-200 outline-none focus:border-pink-400/60"
        />
      </div>

      {/* Progress Bar */}
      <div className="mb-4 rounded-xl border border-white/10 bg-black/25 p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-zinc-400">
            Progres ({completedCount}/{dayTasks.length} tugas)
          </span>
          <span className="font-semibold text-pink-300">{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-4 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tambah jadwal / tugas baru..."
          className="w-full rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-pink-400/60"
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Clock className="h-3.5 w-3.5" />
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-md border border-white/10 bg-black/35 px-2 py-1 text-xs text-zinc-200 outline-none"
            />
            <span>–</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-md border border-white/10 bg-black/35 px-2 py-1 text-xs text-zinc-200 outline-none"
            />
          </div>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-xs text-zinc-200 outline-none"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button
            type="submit"
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-pink-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        </div>
      </form>

      {/* Task List */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {dayTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-10 text-center text-xs text-zinc-500">
            <AlertCircle className="h-5 w-5 text-zinc-600" />
            <p>Belum ada jadwal untuk tanggal ini.</p>
            <p className="text-[11px] text-zinc-600">
              Coba ketik di chat: &ldquo;Susunin jadwal produktifku hari ini&rdquo;
            </p>
          </div>
        ) : (
          dayTasks.map((task) => (
            <div
              key={task.id}
              className={`group flex items-start gap-2.5 rounded-xl border p-3 transition ${
                task.completed
                  ? 'border-white/5 bg-white/[0.02] opacity-60'
                  : 'border-white/10 bg-white/[0.04] hover:border-pink-400/30'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="mt-0.5 text-zinc-400 transition hover:text-pink-400"
              >
                {task.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs font-medium leading-snug ${
                    task.completed ? 'text-zinc-500 line-through' : 'text-zinc-100'
                  }`}
                >
                  {task.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {(task.startTime || task.endTime) && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {task.startTime ?? '--:--'}
                      {task.endTime ? ` – ${task.endTime}` : ''}
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${
                      PRIORITY_STYLES[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
                {task.notes && (
                  <p className="mt-1 text-[11px] text-zinc-500">{task.notes}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                className="rounded-md p-1 text-zinc-500 opacity-0 transition hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100"
                title="Hapus tugas"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

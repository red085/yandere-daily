import React, { useEffect, useState } from 'react';
import { Send, Settings, Sparkles } from 'lucide-react';
import { CharacterStage } from './components/CharacterStage';
import { SchedulePanel } from './components/SchedulePanel';
import { SettingsModal } from './components/SettingsModal';
import { ChatHistoryModal } from './components/ChatHistoryModal';
import { runGeminiAssistantTurn } from './services/geminiService';
import {
  DEFAULT_SETTINGS,
  getTodayIsoDate,
  loadAppState,
  saveAppState,
  triggerDesktopNotification,
} from './services/storageService';
import type {
  AppSettings,
  ChatMessage,
  Mood,
  PersistedAppState,
  ScheduleTask,
} from './types/app';

function clampMeter(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export const App: React.FC = () => {
  const [hydrated, setHydrated] = useState(false);
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [affection, setAffection] = useState(72);
  const [obsession, setObsession] = useState(35);
  const [currentMood, setCurrentMood] = useState<Mood>('base');

  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadAppState().then((loaded) => {
      setTasks(loaded.tasks);
      setMessages(loaded.messages);
      setSettings(loaded.settings);
      setAffection(loaded.affection);
      setObsession(loaded.obsession);
      setCurrentMood(loaded.currentMood);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: PersistedAppState = {
      tasks,
      messages,
      settings,
      affection,
      obsession,
      currentMood,
    };
    void saveAppState(state);
  }, [hydrated, tasks, messages, settings, affection, obsession, currentMood]);

  // Light reminder check every 60s for tasks starting right now
  useEffect(() => {
    if (!hydrated || !settings.notificationsEnabled) return;
    const notifiedIds = new Set<string>();

    const checkReminders = () => {
      const now = new Date();
      const today = getTodayIsoDate();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      for (const task of tasks) {
        if (
          !task.completed &&
          task.date === today &&
          task.startTime === hhmm &&
          !notifiedIds.has(task.id)
        ) {
          notifiedIds.add(task.id);
          void triggerDesktopNotification(
            `${settings.assistantName} mengingatkanmu~`,
            `Sudah waktunya: ${task.title}`
          );
        }
      }
    };

    const interval = window.setInterval(checkReminders, 30_000);
    return () => window.clearInterval(interval);
  }, [hydrated, tasks, settings.notificationsEnabled, settings.assistantName]);

  const latestAssistantMessage = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const handleAddTask = (
    draft: Omit<ScheduleTask, 'id' | 'completed' | 'createdAt'>
  ) => {
    const newTask: ScheduleTask = {
      ...draft,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, newTask]);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextCompleted = !t.completed;
        if (nextCompleted) {
          setAffection((a) => clampMeter(a + 3));
        }
        return { ...t, completed: nextCompleted };
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setChatInput('');
    setIsThinking(true);

    try {
      const result = await runGeminiAssistantTurn({
        userInput: trimmed,
        history: nextHistory,
        tasks,
        selectedDate,
        currentMood,
        settings,
      });

      setTasks(result.updatedTasks);
      setCurrentMood(result.mood);
      setAffection((a) => clampMeter(a + result.affectionDelta));
      setObsession((o) => clampMeter(o + result.obsessionDelta));

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        text: result.replyText,
        mood: result.mood,
        timestamp: new Date().toISOString(),
        actionsTaken: result.actionsTaken,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Gagal terhubung ke Gemini API.';
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-err`,
          role: 'assistant',
          mood: 'yandere',
          text: `Aduh... koneksiku ke Gemini error sebentar (${detail}). Cek API Key atau jaringanmu ya, ${settings.userName}.`,
          timestamp: new Date().toISOString(),
        },
      ]);
      setCurrentMood('yandere');
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-[#0e0b14] text-zinc-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-white/10 bg-[#120e1b]/90 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/30 to-violet-500/30 ring-1 ring-pink-400/40">
            <Sparkles className="h-4 w-4 text-pink-300" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide text-zinc-100">
              Yandere Daily
            </h1>
            <p className="text-[11px] text-zinc-400">
              Daily Life Planner • {settings.apiKey ? 'Gemini Connected' : 'API Key belum diisi'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-pink-400/40 hover:bg-pink-500/10"
        >
          <Settings className="h-3.5 w-3.5 text-pink-300" />
          Pengaturan
        </button>
      </header>

      {/* Main Split View */}
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <section className="min-h-0 lg:col-span-5">
          <CharacterStage
            assistantName={settings.assistantName}
            mood={currentMood}
            affection={affection}
            obsession={obsession}
            latestMessage={latestAssistantMessage}
            isThinking={isThinking}
            onToggleMoodPreview={() =>
              setCurrentMood((m) => (m === 'base' ? 'yandere' : 'base'))
            }
            onOpenChatHistory={() => setShowHistory(true)}
          />
        </section>

        <section className="min-h-0 lg:col-span-7">
          <SchedulePanel
            tasks={tasks}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        </section>
      </main>

      {/* Bottom Chat Input Bar */}
      <footer className="border-t border-white/10 bg-[#120e1b]/95 px-4 py-3">
        <form onSubmit={handleSendChat} className="mx-auto flex max-w-6xl items-center gap-2.5">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={`Ngobrol atau minta ${settings.assistantName} atur jadwalmu (misal: "Tambahin belajar coding jam 20:00-21:30")...`}
            className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-pink-400/60"
          />
          <button
            type="submit"
            disabled={isThinking || !chatInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Kirim
          </button>
        </form>
      </footer>

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={setSettings}
        />
      )}

      {showHistory && (
        <ChatHistoryModal
          messages={messages}
          assistantName={settings.assistantName}
          userName={settings.userName}
          onClose={() => setShowHistory(false)}
          onClearHistory={() =>
            setMessages([
              {
                id: `reset-${Date.now()}`,
                role: 'assistant',
                mood: 'base',
                text: `Riwayat chat dibersihkan. Tapi jadwalmu tetap aman di tanganku, ${settings.userName}~`,
                timestamp: new Date().toISOString(),
              },
            ])
          }
        />
      )}
    </div>
  );
};

export default App;

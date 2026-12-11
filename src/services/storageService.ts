import type { AppSettings, PersistedAppState, ScheduleTask } from '../types/app';

const LOCAL_STORAGE_KEY = 'yandere_daily_state_v1';

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  model: 'gemini-2.5-flash',
  assistantName: 'Alice',
  userName: 'Master',
  yandereIntensity: 'balanced',
  notificationsEnabled: true,
};

export function createInitialState(): PersistedAppState {
  const today = getTodayIsoDate();
  const starterTasks: ScheduleTask[] = [
    {
      id: 'starter-1',
      title: 'Cek & rapikan jadwal hari ini bareng Alice',
      date: today,
      startTime: '09:00',
      endTime: '09:30',
      priority: 'high',
      completed: false,
      notes: 'Bisa minta Alice atur ulang lewat chat di sebelah.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'starter-2',
      title: 'Fokus kerja / belajar sesi 1',
      date: today,
      startTime: '10:00',
      endTime: '12:00',
      priority: 'medium',
      completed: false,
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    tasks: starterTasks,
    messages: [
      {
        id: 'welcome-1',
        role: 'assistant',
        mood: 'base',
        text: 'Selamat datang kembali~ Aku sudah menyiapkan jadwalmu hari ini. Masukkan Gemini API Key di Pengaturan ya, biar aku bisa selalu mengawasi—eh, membantu mengatur hari-harimu.',
        timestamp: new Date().toISOString(),
      },
    ],
    settings: DEFAULT_SETTINGS,
    affection: 72,
    obsession: 35,
    currentMood: 'base',
  };
}

export async function loadAppState(): Promise<PersistedAppState> {
  const fallback = createInitialState();

  try {
    if (window.electronAPI) {
      const loaded = (await window.electronAPI.loadState()) as Partial<PersistedAppState> | null;
      if (loaded) {
        return {
          ...fallback,
          ...loaded,
          settings: { ...DEFAULT_SETTINGS, ...(loaded.settings ?? {}) },
        };
      }
      return fallback;
    }

    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return {
      ...fallback,
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return fallback;
  }
}

export async function saveAppState(state: PersistedAppState): Promise<void> {
  try {
    if (window.electronAPI) {
      await window.electronAPI.saveState(state);
      return;
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors so UI stays responsive
  }
}

export async function triggerDesktopNotification(title: string, body: string): Promise<void> {
  if (window.electronAPI) {
    await window.electronAPI.showNotification(title, body);
    return;
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

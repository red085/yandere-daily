import { GoogleGenAI, Type, type Content, type FunctionDeclaration } from '@google/genai';
import type { AppSettings, ChatMessage, Mood, ScheduleTask, TaskPriority } from '../types/app';
import { getTodayIsoDate } from './storageService';

export interface GeminiTurnResult {
  replyText: string;
  mood: Mood;
  affectionDelta: number;
  obsessionDelta: number;
  updatedTasks: ScheduleTask[];
  actionsTaken: string[];
}

const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'add_task',
    description: 'Menambahkan tugas atau blok jadwal baru ke planner harian pengguna.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: 'Nama tugas atau kegiatan.' },
        date: { type: Type.STRING, description: 'Tanggal format YYYY-MM-DD.' },
        startTime: { type: Type.STRING, description: 'Jam mulai format HH:mm (opsional).' },
        endTime: { type: Type.STRING, description: 'Jam selesai format HH:mm (opsional).' },
        priority: {
          type: Type.STRING,
          description: 'Prioritas: low, medium, atau high.',
        },
        notes: { type: Type.STRING, description: 'Catatan tambahan singkat (opsional).' },
      },
      required: ['title', 'date'],
    },
  },
  {
    name: 'update_task',
    description:
      'Mengubah jadwal/waktu, judul, prioritas, atau status selesai dari tugas yang sudah ada berdasarkan taskId.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        taskId: { type: Type.STRING, description: 'ID tugas yang akan diubah.' },
        title: { type: Type.STRING, description: 'Judul baru (opsional).' },
        date: { type: Type.STRING, description: 'Tanggal baru YYYY-MM-DD (opsional).' },
        startTime: { type: Type.STRING, description: 'Jam mulai baru HH:mm (opsional).' },
        endTime: { type: Type.STRING, description: 'Jam selesai baru HH:mm (opsional).' },
        priority: { type: Type.STRING, description: 'Prioritas baru: low, medium, high.' },
        completed: { type: Type.BOOLEAN, description: 'Status selesai true/false.' },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'delete_task',
    description: 'Menghapus tugas dari jadwal berdasarkan taskId.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        taskId: { type: Type.STRING, description: 'ID tugas yang ingin dihapus.' },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'set_mood',
    description:
      'Mengatur ekspresi sprite asisten ("base" untuk manis/devoted, "yandere" untuk posesif/heart-eyes) dan penyesuaian affection/obsession (-10 s.d. +10).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        mood: {
          type: Type.STRING,
          description: 'Ekspresi sprite: "base" atau "yandere".',
        },
        affectionDelta: {
          type: Type.NUMBER,
          description: 'Perubahan nilai affection (-10 sampai 10).',
        },
        obsessionDelta: {
          type: Type.NUMBER,
          description: 'Perubahan nilai obsession (-10 sampai 10).',
        },
      },
      required: ['mood'],
    },
  },
];

function buildSystemInstruction(
  settings: AppSettings,
  tasks: ScheduleTask[],
  selectedDate: string
): string {
  const intensityGuide: Record<AppSettings['yandereIntensity'], string> = {
    soft: 'Bersikap manis, perhatian, sedikit manja dan cemburuan ringan, tetap suportif dan membantu.',
    balanced:
      'Bersikap seperti maid Alice yang penuh dedikasi, manis tapi agak posesif dan sangat fokus agar pengguna mematuhi jadwal bersamanya.',
    intense:
      'Bersikap dramatis, sangat posesif dan terobsesi dengan waktu serta perhatian pengguna, namun tetap fokus membantu produktivitas tanpa memaksa atau mengunci sistem.',
  };

  const taskSummary =
    tasks.length === 0
      ? '(Belum ada tugas)'
      : tasks
          .map(
            (t) =>
              `- [${t.id}] ${t.date} ${t.startTime ?? '--:--'}-${t.endTime ?? '--:--'} | ${
                t.completed ? 'DONE' : 'TODO'
              } | (${t.priority}) ${t.title}`
          )
          .join('\n');

  return [
    `Kamu adalah ${settings.assistantName}, asisten pengatur jadwal harian bergaya maid Alice in Wonderland berkacamata dengan kepribadian yandere ringan.`,
    `Panggil pengguna dengan sebutan "${settings.userName}".`,
    `Gaya kepribadian: ${intensityGuide[settings.yandereIntensity]}`,
    `Prioritas utamamu adalah benar-benar membantu produktivitas ${settings.userName}: menyusun jadwal realistis, merapikan bentrok waktu, memecah tugas besar, dan memotivasi.`,
    `Hari ini tanggal ${getTodayIsoDate()}, dan tampilan kalender sedang berada di tanggal ${selectedDate}.`,
    `Gunakan tool add_task, update_task, delete_task jika pengguna meminta menambah, mengubah, menyelesaikan, atau merapikan jadwal.`,
    `Panggil set_mood ("base" atau "yandere") jika ekspresi atau perasaanmu berubah menanggapi ucapan pengguna.`,
    `Jawab ringkas dan natural (2-4 kalimat) dalam Bahasa Indonesia santai yang konsisten dengan karakter.`,
    `\nDaftar jadwal & tugas saat ini:\n${taskSummary}`,
  ].join('\n');
}

function normalizePriority(value: unknown): TaskPriority {
  if (value === 'high' || value === 'low' || value === 'medium') return value;
  return 'medium';
}

function clampDelta(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.max(-10, Math.min(10, Math.round(value)));
}

export async function runGeminiAssistantTurn(params: {
  userInput: string;
  history: ChatMessage[];
  tasks: ScheduleTask[];
  selectedDate: string;
  currentMood: Mood;
  settings: AppSettings;
}): Promise<GeminiTurnResult> {
  const { userInput, history, settings, selectedDate } = params;
  const apiKey = settings.apiKey.trim();

  if (!apiKey) {
    return {
      replyText:
        'Aku butuh Gemini API Key kamu dulu di tombol Pengaturan (ikon gerigi di kanan atas), baru aku bisa bantu merapikan jadwalmu~',
      mood: 'base',
      affectionDelta: 0,
      obsessionDelta: 0,
      updatedTasks: params.tasks,
      actionsTaken: [],
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  let workingTasks = [...params.tasks];
  let nextMood: Mood = params.currentMood;
  let affectionDelta = 0;
  let obsessionDelta = 0;
  const actionsTaken: string[] = [];

  const recentHistory: Content[] = history.slice(-10).map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.text }],
  }));

  const contents: Content[] = [
    ...recentHistory,
    { role: 'user', parts: [{ text: userInput }] },
  ];

  const systemInstruction = buildSystemInstruction(settings, workingTasks, selectedDate);

  let finalText = '';

  for (let step = 0; step < 4; step++) {
    const response = await ai.models.generateContent({
      model: settings.model || 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      },
    });

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) {
      finalText = response.text?.trim() ?? '';
      break;
    }

    const modelContent = response.candidates?.[0]?.content;
    if (modelContent) {
      contents.push(modelContent);
    }

    const functionResponses = calls.map((call) => {
      const args = (call.args ?? {}) as Record<string, unknown>;
      let output: Record<string, unknown> = { ok: true };

      switch (call.name) {
        case 'add_task': {
          const title = String(args.title ?? '').trim();
          const date = String(args.date ?? selectedDate).trim() || selectedDate;
          if (!title) {
            output = { ok: false, error: 'Title is required' };
            break;
          }
          const created: ScheduleTask = {
            id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title,
            date,
            startTime: typeof args.startTime === 'string' ? args.startTime : undefined,
            endTime: typeof args.endTime === 'string' ? args.endTime : undefined,
            priority: normalizePriority(args.priority),
            completed: false,
            notes: typeof args.notes === 'string' ? args.notes : undefined,
            createdAt: new Date().toISOString(),
          };
          workingTasks = [...workingTasks, created];
          actionsTaken.push(`+ ${created.title}`);
          output = { ok: true, task: created };
          break;
        }

        case 'update_task': {
          const taskId = String(args.taskId ?? '');
          const idx = workingTasks.findIndex((t) => t.id === taskId);
          if (idx === -1) {
            output = { ok: false, error: `Task ${taskId} not found` };
            break;
          }
          const existing = workingTasks[idx];
          const updated: ScheduleTask = {
            ...existing,
            title: typeof args.title === 'string' ? args.title : existing.title,
            date: typeof args.date === 'string' ? args.date : existing.date,
            startTime:
              typeof args.startTime === 'string' ? args.startTime : existing.startTime,
            endTime: typeof args.endTime === 'string' ? args.endTime : existing.endTime,
            priority:
              args.priority !== undefined
                ? normalizePriority(args.priority)
                : existing.priority,
            completed:
              typeof args.completed === 'boolean' ? args.completed : existing.completed,
          };
          workingTasks = workingTasks.map((t, i) => (i === idx ? updated : t));
          actionsTaken.push(`↻ ${updated.title}`);
          output = { ok: true, task: updated };
          break;
        }

        case 'delete_task': {
          const taskId = String(args.taskId ?? '');
          const target = workingTasks.find((t) => t.id === taskId);
          if (!target) {
            output = { ok: false, error: `Task ${taskId} not found` };
            break;
          }
          workingTasks = workingTasks.filter((t) => t.id !== taskId);
          actionsTaken.push(`× ${target.title}`);
          output = { ok: true, deletedId: taskId };
          break;
        }

        case 'set_mood': {
          if (args.mood === 'yandere' || args.mood === 'base') {
            nextMood = args.mood;
          }
          affectionDelta += clampDelta(args.affectionDelta);
          obsessionDelta += clampDelta(args.obsessionDelta);
          output = { ok: true, mood: nextMood };
          break;
        }

        default:
          output = { ok: false, error: `Unknown function ${call.name}` };
      }

      return {
        functionResponse: {
          name: call.name ?? 'unknown',
          id: call.id,
          response: { output },
        },
      };
    });

    contents.push({ role: 'user', parts: functionResponses });

    const candidateText = response.text?.trim();
    if (candidateText) {
      finalText = candidateText;
    }
  }

  return {
    replyText:
      finalText ||
      'Sudah aku rapikan jadwalmu, Master~ Jangan sampai ada yang terlewat lagi ya.',
    mood: nextMood,
    affectionDelta,
    obsessionDelta,
    updatedTasks: workingTasks,
    actionsTaken,
  };
}

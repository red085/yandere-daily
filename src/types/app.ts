export type Mood = 'base' | 'yandere';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface ScheduleTask {
  id: string;
  title: string;
  /** Date string in YYYY-MM-DD format */
  date: string;
  /** Optional HH:mm start time */
  startTime?: string;
  /** Optional HH:mm end time */
  endTime?: string;
  priority: TaskPriority;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mood?: Mood;
  timestamp: string;
  actionsTaken?: string[];
}

export interface AppSettings {
  apiKey: string;
  model: string;
  assistantName: string;
  userName: string;
  yandereIntensity: 'soft' | 'balanced' | 'intense';
  notificationsEnabled: boolean;
}

export interface PersistedAppState {
  tasks: ScheduleTask[];
  messages: ChatMessage[];
  settings: AppSettings;
  affection: number;
  obsession: number;
  currentMood: Mood;
}

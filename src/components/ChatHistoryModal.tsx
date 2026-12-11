import React from 'react';
import { X, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../types/app';

interface ChatHistoryModalProps {
  messages: ChatMessage[];
  assistantName: string;
  userName: string;
  onClose: () => void;
  onClearHistory: () => void;
}

export const ChatHistoryModal: React.FC<ChatHistoryModalProps> = ({
  messages,
  assistantName,
  userName,
  onClose,
  onClearHistory,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl border border-white/15 bg-[#161122] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-zinc-100">Riwayat Percakapan</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-400 hover:bg-rose-500/15 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Bersihkan
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
          {messages.map((msg) => {
            const isAssistant = msg.role === 'assistant';
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-3 ${
                  isAssistant
                    ? 'border-pink-400/20 bg-pink-500/5'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className={isAssistant ? 'font-semibold text-pink-300' : 'font-semibold text-sky-300'}>
                    {isAssistant ? assistantName : userName}
                  </span>
                  <span className="text-zinc-500">
                    {new Date(msg.timestamp).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="leading-relaxed text-zinc-200">{msg.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

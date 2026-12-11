import React from 'react';
import { Heart, Flame, Sparkles, MessageSquare } from 'lucide-react';
import baseSprite from '../assets/char_sprite_base.jpg';
import yandereSprite from '../assets/char_sprite_yandere.jpg';
import { useTransparentSprite } from '../utils/transparentSprite';
import type { ChatMessage, Mood } from '../types/app';

interface CharacterStageProps {
  assistantName: string;
  mood: Mood;
  affection: number;
  obsession: number;
  latestMessage?: ChatMessage;
  isThinking: boolean;
  onToggleMoodPreview: () => void;
  onOpenChatHistory: () => void;
}

export const CharacterStage: React.FC<CharacterStageProps> = ({
  assistantName,
  mood,
  affection,
  obsession,
  latestMessage,
  isThinking,
  onToggleMoodPreview,
  onOpenChatHistory,
}) => {
  const cleanBase = useTransparentSprite(baseSprite);
  const cleanYandere = useTransparentSprite(yandereSprite);
  const activeSprite = mood === 'yandere' ? cleanYandere : cleanBase;
  const isYandere = mood === 'yandere';

  return (
    <div
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-500 ${
        isYandere
          ? 'border-rose-500/45 bg-gradient-to-b from-[#1f0b18] via-[#150914] to-[#0c0710] shadow-[0_0_50px_rgba(244,63,94,0.18)]'
          : 'border-purple-400/20 bg-gradient-to-b from-[#1b152a] via-[#141020] to-[#0d0a14] shadow-[0_0_40px_rgba(168,85,247,0.12)]'
      }`}
    >
      {/* Atmospheric gothic vignette & glow */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isYandere
            ? 'bg-[radial-gradient(circle_at_50%_38%,rgba(244,63,94,0.22),transparent_65%)]'
            : 'bg-[radial-gradient(circle_at_50%_38%,rgba(168,85,247,0.18),transparent_65%)]'
        }`}
      />

      {/* Top HUD: Mood & Meters */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/25 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMoodPreview}
            title="Klik untuk preview ganti ekspresi sprite"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition ${
              isYandere
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                : 'border-violet-400/35 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
            }`}
          >
            {isYandere ? (
              <Flame className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
            )}
            {isYandere ? 'Yandere Mode' : 'Devoted Mode'}
          </button>

          <button
            type="button"
            onClick={onOpenChatHistory}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-white/10"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Log Chat
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5" title="Affection">
            <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
            <span className="text-zinc-400">Affection</span>
            <span className="font-semibold text-pink-200">{affection}%</span>
          </div>
          <div className="flex items-center gap-1.5" title="Obsession">
            <Flame className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            <span className="text-zinc-400">Obsession</span>
            <span className="font-semibold text-rose-300">{obsession}%</span>
          </div>
        </div>
      </div>

      {/* Center Sprite Stage */}
      <div className="relative flex min-h-0 flex-1 items-end justify-center overflow-hidden px-4 pt-2">
        <img
          src={activeSprite}
          alt={`${assistantName} (${mood})`}
          className={`max-h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-transform duration-500 ${
            isYandere ? 'scale-[1.03]' : 'scale-100'
          }`}
        />
      </div>

      {/* Visual Novel Dialogue Box */}
      <div className="relative z-10 border-t border-white/15 bg-[#0b0811]/90 p-4 backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span
            className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-bold tracking-wider uppercase ${
              isYandere
                ? 'bg-rose-600/30 text-rose-200 ring-1 ring-rose-500/50'
                : 'bg-violet-600/25 text-violet-200 ring-1 ring-violet-400/40'
            }`}
          >
            {assistantName}
          </span>
          {isThinking && (
            <span className="animate-pulse text-xs text-pink-300">
              sedang mencatat &amp; memikirkanmu...
            </span>
          )}
        </div>

        <p className="min-h-[3.25rem] text-sm leading-relaxed text-zinc-100">
          {latestMessage?.text ?? 'Aku siap menata harimu, Master~'}
        </p>

        {latestMessage?.actionsTaken && latestMessage.actionsTaken.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {latestMessage.actionsTaken.map((action, idx) => (
              <span
                key={`${action}-${idx}`}
                className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-200"
              >
                {action}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

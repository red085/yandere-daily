import React, { useState } from 'react';
import { X, KeyRound, Bell, Save } from 'lucide-react';
import type { AppSettings } from '../types/app';

interface SettingsModalProps {
  settings: AppSettings;
  onClose: () => void;
  onSave: (updated: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<AppSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#161122] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-pink-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Pengaturan Assistant &amp; Gemini API
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-300">
              Google Gemini API Key (Disimpan Lokal)
            </label>
            <input
              type="password"
              value={form.apiKey}
              onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
              placeholder="AIza..."
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-zinc-100 outline-none focus:border-pink-400"
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Key hanya disimpan di perangkat lokal kamu dan dipakai langsung untuk request ke Google Gemini API.
            </p>
          </div>

          <div>
            <label className="mb-1 block font-medium text-zinc-300">Model Gemini</label>
            <select
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-zinc-100 outline-none focus:border-pink-400"
            >
              <option value="gemini-2.5-flash">gemini-2.5-flash (Cepat &amp; Hemat)</option>
              <option value="gemini-2.5-pro">gemini-2.5-pro (Lebih Pintar)</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-300">Nama Maid</label>
              <input
                type="text"
                value={form.assistantName}
                onChange={(e) => setForm({ ...form, assistantName: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-zinc-100 outline-none focus:border-pink-400"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-300">Panggilan Kamu</label>
              <input
                type="text"
                value={form.userName}
                onChange={(e) => setForm({ ...form, userName: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-zinc-100 outline-none focus:border-pink-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-zinc-300">
              Intensitas Yandere
            </label>
            <select
              value={form.yandereIntensity}
              onChange={(e) =>
                setForm({
                  ...form,
                  yandereIntensity: e.target.value as AppSettings['yandereIntensity'],
                })
              }
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-zinc-100 outline-none focus:border-pink-400"
            >
              <option value="soft">Soft (Manja &amp; Sedikit Cemburuan)</option>
              <option value="balanced">Balanced (Manis tapi Posesif)</option>
              <option value="intense">Intense (Penuh Obsesi &amp; Menekan)</option>
            </select>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <span className="flex items-center gap-2 text-zinc-200">
              <Bell className="h-4 w-4 text-pink-400" />
              Notifikasi Desktop Windows
            </span>
            <input
              type="checkbox"
              checked={form.notificationsEnabled}
              onChange={(e) =>
                setForm({ ...form, notificationsEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-pink-500"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2 text-zinc-300 hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-pink-600 px-4 py-2 font-medium text-white hover:bg-pink-500"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

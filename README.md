# Yandere Daily

Desktop app pengatur jadwal harian (*daily life manager*) untuk Windows (dan siap dibuild ke Linux/Nyarch) bertema *yandere maid* yang ditenagai oleh **Google Gemini API** (BYO API Key).

## Fitur Saat Ini (MVP Produktivitas)
- **Daily Schedule & To-Do List**: Tambah, tandai selesai, filter per tanggal, prioritas (`low`/`medium`/`high`), dan *progress bar* harian.
- **Visual Novel Stage**: Menampilkan sprite karakter dengan pembersihan latar putih otomatis di runtime + perubahan ekspresi (`base` & `yandere`) serta kotak dialog dan riwayat chat.
- **Google Gemini API (BYO Key)**: Chat interaktif dengan *function calling* (`add_task`, `update_task`, `delete_task`, `set_mood`) sehingga AI bisa langsung membantu menambah atau merapikan jadwalmu.
- **Penyimpanan Lokal & Notifikasi Desktop**: Data disimpan lokal di `userData` Electron (`yandere-daily-data.json`) serta dukungan notifikasi pengingat jadwal Windows.

## Menjalankan di Lokal (Windows)
```powershell
npm install
npm run dev
```

## Build Aplikasi
```powershell
# Verifikasi TypeScript + Vite + Electron main/preload
npm run build

# Package installer Windows (.exe)
npm run pack:win

# Package AppImage Linux (untuk Nyarch / Arch)
npm run pack:linux
```

## Aset Desain Awal
- `design/char_sprite_base.jpg` — Sprite dasar karakter (*Devoted / Teasing*)
- `design/char_sprite_yandere.jpg` — Varian ekspresi *Yandere / Heart-Eyes*

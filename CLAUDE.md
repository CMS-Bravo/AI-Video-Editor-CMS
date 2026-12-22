# AI Video Editor CMS

Balas dalam bahasa pengguna. Bahasa utama proyek: Indonesia.

## Pilih jalur

| Bahan awal | Skill | Folder kerja |
|---|---|---|
| Teks, artikel, rilis, PDF | `konten-animasi-by-screenrecordid` | `projects/<YYYY-MM-DD-nama>/` |
| Rekaman orang bicara, promo vertikal | `it-reelsmaker` | `edit/<id>/` |
| Potong, gabung, kompres, ubah format | `ffmpeg-llm:ffmpeg` | folder proyek terkait |

## Urutan kerja

1. **Brief.** Animasi: salin `projects/_template/` lalu isi `brief.md`.
2. **Naskah.** Tunggu persetujuan pengguna sebelum produksi.
3. **Produksi.**
4. **Cek visual.** Lihat lembar kontak: teks terpotong, tumpang tindih, atau keluar area aman.
5. **Mastering.** Target audio -14 LUFS.
6. **Final.** Unggah ke Google Drive hanya bila diminta, lalu catat tautannya di brief.

Fakta di naskah hanya berasal dari materi pengguna. Jangan memublikasikan video tanpa persetujuan.

## konten-animasi di repo ini

- Skill belum ada di repo (lihat `.claude/skills/README.md`). Kalau tidak tersedia di sesi, minta pengguna mengunggah zip-nya.
- Skill ditulis untuk chat claude.ai. Ganti `/mnt/user-data/outputs/` dengan folder proyek.
- `CHECKPOINT-<nama>.md` di akar folder proyek, kode adegan di `anim/`, VO di `audio/`, hasil di `output/`.
- `timing.py` menulis audio gabungan dan `.srt` di sebelah checkpoint. Itu normal; audionya diabaikan Git.
- Tahap boleh dilanjutkan di sesi yang sama. Tetap simpan checkpoint di akhir tiap tahap.
- `render_mp4.py` tidak menormalkan volume, jadi mastering dilakukan terpisah.

## it-reelsmaker di repo ini

- Akar proyek adalah akar repo. Pengaturannya di `it-reelsmaker.json`.
- `reels/` sengaja belum dibuat: `kit.py new reels` menolak folder yang sudah berisi file.

## Aset gerak CMS

`assets/motion/` berisi judul, transisi, subtitle, penutup, dan objek 3D bermerek CMS. Pakai ini dulu sebelum membuat elemen baru; caranya di `assets/motion/README.md`. Ada enam gaya (`scan`, `stiker`, `kertas`, `blueprint`, `panel`, `blok`); pengguna memilih satu per video.

## Persiapan

```bash
python3 -m venv --system-site-packages .venv && .venv/bin/pip install -r requirements.txt
```

Jalankan skrip Python skill dengan `.venv/bin/python`.

## Git

- Video, audio, dan hasil render tidak masuk Git. Simpan di Google Drive.
- Repo ini publik saat struktur dibuat. Sebelum commit materi klien atau profil brand, pastikan repo sudah private.

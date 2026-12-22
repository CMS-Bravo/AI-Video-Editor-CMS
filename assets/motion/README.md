# CMS Motion Kit

Aset gerak bermerek CMS untuk video vertikal 1080×1920. Konsepnya **Scan & Cetak**: teks dan foto muncul di belakang garis cahaya pemindai, daftar keluar seperti lembar kertas, dan pergantian adegan memakai kertas atau kilatan scan.

Warna, font, dan logo mengikuti `brands/cms/`. Teks bisa diganti tanpa menyentuh kode.

## Persiapan

```bash
npm install --prefix assets/motion
```

Perlu juga `ffmpeg` dan Playwright dengan Chromium.

## Isi

| Klip | Fungsi |
|---|---|
| `latar` | Latar biru bergerak |
| `hook` | Judul pembuka dua baris |
| `kata-belakang` | Kata raksasa di belakang mesin atau orang |
| `label` | Penanda topik |
| `nama-orang` | Nama dan peran pembicara |
| `angka` | Angka yang menghitung naik |
| `layanan` | Daftar dengan ikon |
| `bingkai-foto` | Bingkai untuk foto asli |
| `mesin-asli` | Foto mesin PNG transparan |
| `transisi-kertas`, `transisi-scan` | Pergantian adegan; potong gambar di tengah durasi |
| `logo`, `penutup` | Logo dan kartu WhatsApp |
| `subtitle` | Kata yang sedang diucapkan disorot biru |
| `3d-mesin`, `3d-toner`, `3d-kertas`, `3d-kunci` | Objek 3D tanpa merek pabrikan |

## Gaya

Enam template dengan isi adegan yang sama. Pilih satu per video.

| Gaya | Tampilan | Gerak | Cocok untuk |
|---|---|---|---|
| `scan` | Biru dengan cahaya pemindai, aksen kuning | Teks muncul di belakang garis scan | Profil perusahaan, info layanan |
| `stiker` | Judul kuning miring, stiker putih, label merah, seperti story CMS | Memantul masuk | Promo, tips singkat |
| `kertas` | Kertas sobek, selotip, stabilo kuning | Patah-patah seperti stop-motion | Edukasi, perbandingan, cerita |
| `blueprint` | Gambar garis di kertas teknik navy | Garis tergambar sendiri | Cara kerja mesin, tips perawatan |
| `panel` | Layar sentuh mesin fotocopy | Tombol ditekan, centang muncul | Langkah sewa, panduan memilih |
| `blok` | Bidang kuning, biru, navy, dengan huruf raksasa | Blok bergeser cepat | Hook kuat, pengumuman |

Klip tiap gaya: `<gaya>-latar`, `-hook`, `-objek`, `-poin`, `-penutup`, `-transisi`, `-subtitle`. Teks diganti lewat `props`, sama untuk semua gaya:

| Klip | Props |
|---|---|
| `hook` | `kecil`, `besar`, `sorot` (kata yang diberi aksen) |
| `objek` | `label`, `tanya`, `sorotTanya`, `model` (`copier`, `toner`, `paper`, `wrench`) atau `foto` |
| `poin` | `judul`, `keterangan`, `butir`: tiga pasang `["ikon", "teks"]` |
| `penutup` | `tag`, `ajakan`, `wa`, `situs` |

```bash
# Render contoh semua gaya, atau sebutkan namanya
assets/motion/pratinjau.sh
assets/motion/pratinjau.sh kertas blok
```

## Pakai

Jalankan dari akar repo. Hasil masuk ke `assets/motion/keluaran/`, yang tidak ikut Git.

```bash
# Lihat semua klip dan pengaturannya
node assets/motion/render.cjs daftar

# Satu klip berlatar transparan, untuk CapCut atau Premiere (.mov) atau Remotion (.webm)
node assets/motion/render.cjs label assets/motion/keluaran/label.mov --props '{"teks":"Tips Perawatan"}'

# Subtitle dari berkas SRT
node assets/motion/render.cjs subtitle assets/motion/keluaran/subtitle.mov --srt projects/<nama>/output/<nama>.srt

# Gambar diam transparan di detik tertentu
node assets/motion/render.cjs 3d-toner assets/motion/keluaran/toner.png --saat 1.5

# Video utuh dari susunan klip
node assets/motion/render.cjs assets/motion/contoh.json assets/motion/keluaran/contoh.mp4
```

`.mp4` tidak mendukung transparansi, jadi pakai hanya bila susunannya memuat `latar`.

`contoh.json` memerlukan dua foto di `assets/broll/` dari folder `01_Mesin-Produk` di Drive:

| File | Asal di Drive |
|---|---|
| `panel-mesin.jpg` | `MS03-Mesin Fotocopy Xerox_.jpg` |
| `mesin-3060.png` | `Mesin Fotocopy Fuji Xerox Populer - Docu Centre 3060.png` |

## Batas

- Subtitle dari SRT membagi waktu per kata menurut panjang kata, bukan ucapan sebenarnya.
- Kit tidak memuat musik atau efek suara.
- `angka` dan teks lain hanya boleh berisi fakta yang sudah dikonfirmasi.

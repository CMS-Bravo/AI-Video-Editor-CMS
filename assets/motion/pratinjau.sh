#!/usr/bin/env bash
# Pratinjau gaya dengan isi yang sama. Dari akar repo: assets/motion/pratinjau.sh [gaya ...] (tanpa nama = semua)
set -euo pipefail
K=assets/motion; O=$K/keluaran; mkdir -p "$O"
buat() {
  local g=$1 a b c
  case $g in scan|kertas) a=2.2 b=5.6 c=8.2;; panel) a=2.3 b=5.7 c=8.3;; *) a=2.25 b=5.65 c=8.25;; esac
  cat > "$O/$g.json" <<J
[{"klip":"$g-latar","dur":11.4},
 {"klip":"$g-hook","dur":2.6},
 {"klip":"$g-objek","mulai":2.6,"dur":3.4},
 {"klip":"$g-poin","mulai":6,"dur":2.6},
 {"klip":"$g-penutup","mulai":8.6,"dur":2.8},
 {"klip":"$g-transisi","mulai":$a},{"klip":"$g-transisi","mulai":$b},{"klip":"$g-transisi","mulai":$c},
 {"klip":"$g-subtitle","dur":8.3,"props":{"y":1350,"baris":[
  {"mulai":0.4,"selesai":2.3,"teks":"Lebih pas sewa, atau beli?"},
  {"mulai":3,"selesai":5.7,"teks":"Siapa yang mengurus perawatannya?"},
  {"mulai":6.4,"selesai":8.2,"teks":"Kalau sewa, kami yang tanggung."}]}}]
J
  node $K/render.cjs "$O/$g.json" "$O/gaya-$g.mp4"
}
export -f buat; export K O
[ $# -gt 0 ] || set -- scan stiker kertas blueprint panel blok
printf '%s\n' "$@" | xargs -P "$(( ($(nproc) + 1) / 2 + 1 ))" -I{} bash -euo pipefail -c 'buat {}'

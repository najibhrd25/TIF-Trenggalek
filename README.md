# Booth Trenggalek — Pantai Kebo Camping Experience (2,5 × 2,5 m)

Aplikasi web 3D interaktif berbasis Three.js yang memodelkan stan pameran **Trenggalek Smart Heritage & Tourism Hub — Pantai Kebo Camping Experience** berukuran **2,5 × 2,5 meter** yang dapat dikunjungi secara langsung dalam mode **First-Person Experience** maupun **Orbit**.

## Cara Menjalankan

```bash
npm install
npm run gen        # generate tekstur & rakit model 3D (.glb)
npm run dev        # buka viewer di browser
```

## Kontrol

- **First-Person Mode (`F` atau tombol Masuk First-Person)**: klik layar untuk mengunci kursor, `WASD` untuk berjalan masuk ke dalam booth, `Shift` untuk lari, `Space` untuk lompat, `L` untuk senter.
- **Orbit Mode (`F`)**: klik & tarik untuk memutar, scroll untuk zoom.
- **Hotspot**: klik penanda bulat di tiap zona untuk membaca informasi detail stan.

## Struktur Folder

```
parts/<area>/              komponen 3D per area (booth, wayang, camping, display)
public/
  model/<area>.glb         model terakit yang dimuat aplikasi
  textures/<area>/         tekstur prosedural
  data/hotspot-booth.json  titik informasi interaktif
src/
  main.js, style.css       entry point viewer
  assembly/                manifest, anchor solver, assembly check
  viewer/                  loader, debug helpers, hotspots, lampu
  walk/                    fisika jalan first-person & kolisi
tests/                     unit & integration test (node:test)
tools/
  generate/                generator tekstur & komponen 3D
  lib/                     helper GLB & geometri
  build-models.mjs         perakit parts -> public/model/<area>.glb
  check.mjs                CLI pemeriksaan rakitan
```

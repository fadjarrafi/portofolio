---
status: active
dibuat: 2026-12-10
tags:
  - seo
  - aeo
  - personal-branding
---

# AEO: membuat fadjarrafi.my.id mudah dikutip oleh answer engine

Target AEO situs ini adalah pertanyaan tentang entitas dan proyek, misalnya "siapa Fadjar Rafi",
"developer Laravel + Xendit di Yogyakarta", atau "cara melindungi video kursus dengan signed URL".
Artikel teknis sudah pindah ke `principle.fadjarrafi.my.id`, jadi AEO untuk artikel dikerjakan di
repo blog tersebut. Repo ini cukup menjadi sumber kanonis untuk identitas dan case study.

## Kondisi per 2026-12-10

- `robots.txt` mengizinkan semua bot (`User-agent: *` / `Allow: /`). Permintaan dengan user-agent
  GPTBot, ClaudeBot, PerplexityBot, dan Google-Extended mendapat 200 di Cloudflare.
- Sebelumnya hanya ada JSON-LD `Article`/`BlogPosting` minimal. Belum ada entitas Person, `url`
  tanpa trailing slash (berbeda dengan canonical), dan case study tidak punya author.

## Yang sudah dikerjakan di repo

| Perubahan | Lokasi | Alasan |
| --- | --- | --- |
| Satu sumber identitas (nama, jabatan, `sameAs`, deskripsi) | `src/utils/identity.ts` | JSON-LD, byline, dan llms.txt memakai fakta yang sama. `knowsAbout` dan `worksFor` diambil dari `public/data/experiences.json`. |
| `@graph` JSON-LD di setiap halaman: `WebSite` + `Person` (`/#person`) | `BaseLayout.astro` (prop `jsonLd`) | Entitas yang konsisten membantu LLM menghubungkan situs, GitHub, LinkedIn, dan blog sebagai satu orang. |
| `ProfilePage` di beranda | `src/pages/index.astro` | Tipe resmi schema.org untuk halaman profil. |
| `Article`/`BlogPosting` lengkap: author, publisher, `dateModified`, `mainEntityOfPage`, `inLanguage`, `keywords`, URL dengan `/` | halaman case study dan thoughts | Sinyal kepengarangan dan kesegaran konten. |
| `BreadcrumbList` (Home → bagian → halaman), lewat `breadcrumbNode()` di `identity.ts` | halaman case study, thoughts, dan `/case-studies/` | Menyamai blog principle dan memberi Google jejak navigasi di hasil penelusuran. |
| `CollectionPage` + `ItemList` daftar case study | `src/pages/case-studies/index.astro` | Halaman daftar sebelumnya hanya membawa `WebSite` + `Person`. |
| Byline "By Fadjar Rafi" yang terlihat (`rel="author"`) | halaman case study dan thoughts | Sinyal E-E-A-T harus terlihat juga, tidak cukup hanya di markup. |
| Field `updated` di schema case study | `src/content/config.ts` | Dipakai untuk `dateModified`, label "Updated", dan `lastmod` sitemap. |
| `/llms.txt` dan `/llms-full.txt` | `src/pages/llms*.txt.ts` | Peta situs dalam markdown dan teks lengkap tanpa HTML. Dibuat ulang otomatis setiap build. |
| Deskripsi default diganti (sebelumnya "This is my portfolio.") | `BaseLayout.astro` | Halaman tanpa deskripsi tidak lagi mengirim teks kosong makna. |

## Langkah manual (di luar repo)

- [ ] **Cloudflare → AI Crawl Control / Bots.** Pastikan "Block AI bots" dan managed robots.txt
  untuk AI **tidak** aktif. Tes user-agent di atas tidak membuktikan ini sepenuhnya, karena
  Cloudflare memverifikasi bot asli lewat IP, bukan lewat user-agent.
- [ ] **Bing Webmaster Tools.** Daftarkan situs dan kirim sitemap. ChatGPT search dan Copilot
  memakai indeks Bing. Aktifkan IndexNow bila tersedia di Cloudflare (Crawler Hints).
- [ ] **Rich Results Test / Schema Validator.** Cek beranda dan satu case study setelah deploy.
- [x] **Sisa dari `personal-branding-perbaikan-seo-kanonis.md`:** redirect `www` dan HTTP→HTTPS.
  *Selesai 2026-12-10.*
- [ ] **Repo blog `principle.fadjarrafi.my.id`.** Pakai `@id` yang sama untuk author
  (`https://fadjarrafi.my.id/#person`, `url` ke beranda ini), tambahkan llms.txt, dan beri setiap
  artikel definisi singkat di paragraf pertama. Pertanyaan konsep teknis paling mungkin dikutip
  dari blog itu.
- [ ] **Profil eksternal.** Samakan nama dan jabatan di GitHub, LinkedIn, dan blog, lalu tautkan
  balik ke `fadjarrafi.my.id`. LLM menilai entitas dari kecocokan di banyak sumber.

## Rekomendasi konten (urut dampak)

1. **Angka hasil di setiap case study.** Contoh: waktu proses sebelum/sesudah, jumlah transaksi,
   ukuran video setelah kompresi. LLM lebih memilih kalimat yang berisi fakta yang bisa dicek.
   Letakkan satu kalimat hasil di paragraf pertama "Short Explanation".
2. **Ganti gambar stok Unsplash dengan screenshot asli** (folder `public/screenshoot/` sudah ada).
   Ini bukti pengalaman langsung, dan gambar stok tidak memberi sinyal itu.
3. **Perbaiki summary garden yang kabur.** `recursion` ("Exploring recursion across...") dan
   `mental-transmutation` belum menyatakan klaim apa pun. Tulis ulang menjadi satu kalimat yang
   berisi poin utamanya. Judul `recursion` juga punya spasi di akhir.
4. **Isi `updated` setiap kali case study direvisi**, terutama `devflow` yang masih
   `on-development`.
5. **Blok yang mudah diekstrak.** Di case study teknis seperti `signed-url-video-streaming`,
   tambahkan satu definisi pendek ("Signed URL adalah ...") dan satu tabel perbandingan
   alternatif. Format ini paling sering dikutip utuh oleh answer engine.

## Cara cek ulang

```bash
bun run build
cat dist/llms.txt
grep -o '<script type="application/ld+json">[^<]*' dist/index.html
curl -s https://fadjarrafi.my.id/llms.txt | head
```

Untuk memantau kutipan, tanyakan secara berkala di ChatGPT, Perplexity, Claude, dan Gemini:
"Who is Fadjar Rafi?" dan "signed URL video course platform case study". Catat apakah
fadjarrafi.my.id disebut sebagai sumber.

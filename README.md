# lab-efek-test

Kode testing untuk Lab efek premium di Gemini Canvas.

- `efek.html`: Efek di video
- `anim.html`: Animasi dari ide

File `lab-loader-canvas.html` (yang di-upload ke Canvas) mengambil dua file ini lewat
`https://cdn.jsdelivr.net/gh/arobdesign/lab-efek-test@main/`.

## Studio Arab (استوديو الرسوم العربية)

- `studio-arab/studio.html`: aplikasi lengkapnya (template, timeline, set Arab, suara Gemini, export MP4).
- `studio-arab/loader-canvas.html`: file kecil yang di-upload ke Gemini Canvas. Dia ngambil `studio.html` lewat
  `https://cdn.jsdelivr.net/gh/arobdesign/lab-efek-test@main/studio-arab/studio.html`.
- Loader selalu ngambil commit terbaru dari GitHub, jadi nggak kena cache. Kalau tetap kelihatan versi lama, buka `https://purge.jsdelivr.net/gh/arobdesign/lab-efek-test@main/studio-arab/studio.html`.
- Template "Bento" (٢١): 20 file MOGRT "Bento 001–020" jadi satu template. Datanya dibaca `studio-arab/template/bento_extract.py` dari project After Effects di dalam MOGRT (butuh `py_aep`), pemutarnya ada di `template/tpl.js`. Kartu di Efek di video dibuat `template/bentocard.py`.
- Template "Pickleball" (٢٢): 4 file MOGRT "Pickleball Sport 1–4" jadi satu template. Datanya dibaca `studio-arab/template/pickle_extract.py`, pemutarnya ada di `template/tpl.js`, gambarnya di `studio-arab/pickle/`. Font Bernoru tidak dibawa (diganti Unbounded). Kartu di Efek di video dibuat `template/picklecard.py`.
- Template "Urban billboard" (٢٤): 9 mockup billboard dari "Urban Billboard Mockups.prproj" jadi satu template potret. Sudut layar, teks, dan logo dibaca `studio-arab/template/urban_extract.py`, pemutarnya ada di `template/tpl.js` (WebGL), video gedung dan masknya di `studio-arab/urban/`. Font Belgiano, Universal Serif, Coolvetica, dan Barber Chop tidak dibawa (diganti font gratis). Kartu di Efek di video dibuat `template/urbancard.py`.
- Template "Watch hologram" (٢٦): ketuk jam tangan, lalu galeri 6 kartu dan widget (jam, baterai, detak jantung, cuaca) melayang, dan kartu 1 membesar. Semuanya digambar kode di `template/tpl.js` (tanpa file aset gambar); klip jam bawaan ada di `studio-arab/watch/tap.mp4` (bisa diganti pengguna), isi galeri diunggah pengguna. Kartu di Efek di video dibuat `template/watchcard.py`.
- Template "صورة ثلاثية الأبعاد / 3D photo" (٢٧), **disembunyikan sementara**. Untuk menampilkan lagi: tambahkan `26` di depan grup pertama `groups()` di `template/tpl.js`, jalankan `inject.py`, lalu `photo3dcard.py`. Isinya: foto diam jadi hidup. Peta kedalaman dibaca di browser oleh Depth Anything V2 Small (Apache-2.0, lewat transformers.js, model diambil dari huggingface.co; kalau gagal dipakai perkiraan), foto ditempel ke mesh WebGL dan digerakkan kamera, lalu diberi partikel. Semua kode dan dua adegan contoh digambar sendiri di `template/tpl.js`; tidak memakai file Photomotion. Kartu di Efek di video dibuat `template/photo3dcard.py`.
- Template "Business startup" (٣٠): 5 desain story dari "Business Startup.aep". Datanya dibaca `studio-arab/template/startup_extract.py` (butuh `py_aep`), pemutarnya ada di `template/tpl.js`. Desain 2, 3, dan 4 punya kotak foto/video yang di-mask mengikuti desain aslinya. Font Varela dan Kanit. Kartu di Efek di video dibuat `template/startupcard.py`.
- Judul "Bold Hook" (tab Efek, label JUDUL): 25 judul dari "Bold Hook Titles Pack.aep". Datanya dibaca `studio-arab/template/boldhook_extract.py` (butuh `py_aep`), digambar `template/boldhooks.js`, dipasang ke studio.html oleh `template/boldhookfx.py`. Pengaturan tiap klip ada di kartu klipnya.
- Cartoon Studio, elemen 3D obrolan: 104 benda 3D (dibuat dari kode, tanpa file aset) muncul sendiri sesuai kata di dialog (Arab/Inggris); skrip AI juga boleh memilih elemen per baris. Model dan daftar kata di `studio-arab/template/elements.js`, dipasang ke studio.html oleh `template/elements.py`. Bisa dimatikan di tab suara.
- Template "ورق وحبر / Paper & ink" (٣١): tiga warna (kertas, hitam, merah), satu adegan per kalimat (lembaran sobek, potongan orang hitam-putih, halaman hitam, daftar bernomor, angka). Semua digambar kode di `template/paperink.js` (desain sendiri, tanpa file aset); `inject.py` memasukkannya ke `tpl.js`. Kartu di Efek di video dibuat `template/papercard.py`.
- B-roll otomatis (semua template dan Talk to cartoon): tombol "ركّب B-roll", layar penuh/atas/bawah, kategori topik. Video asli memakai pustaka benda foto-realistis sendiri (`studio-arab/broll-assets/`, Poly Haven CC0); kartun memakai benda 3D studio. Gemini hanya memilih (1 panggilan teks). Kode: `studio-arab/template/broll.js`.

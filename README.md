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
- Loader selalu ngambil commit terbaru dari GitHub, jadi nggak kena cache. Kalau tetap kelihatan versi lama, klik tombol **↻ تحديث / Update** di pojok bawah, atau buka `https://purge.jsdelivr.net/gh/arobdesign/lab-efek-test@main/studio-arab/studio.html`.

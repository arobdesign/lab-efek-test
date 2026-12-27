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

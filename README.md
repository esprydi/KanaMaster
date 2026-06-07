# 🎌 KanaMaster

**KanaMaster** adalah sebuah aplikasi web interaktif yang dirancang untuk membantu Anda belajar dan menguasai huruf bahasa Jepang (Hiragana, Katakana, dan Kanji level N5-N1). 

Aplikasi ini dibangun menggunakan teknologi web dasar murni (**Vanilla JavaScript**) sehingga sangat ringan, cepat, dan tidak memerlukan proses instalasi yang rumit. KanaMaster juga mendukung mode **Offline (Progressive Web App / PWA)** dan dilengkapi dengan kecerdasan buatan dari **Web Speech API** untuk membantu mengevaluasi pengucapan bahasa Jepang Anda.

---

## ✨ Fitur Utama

1. **Mode Kuis Pilihan Ganda:** Uji ingatan Anda dengan menebak arti atau bacaan (Romaji) dari setiap karakter Hiragana, Katakana, dan Kanji.
2. **Pengenalan Suara (Voice Input):** Fitur canggih yang memungkinkan Anda menjawab kuis dengan cara diucapkan (berbicara) menggunakan mikrofon. Sistem akan langsung mendeteksi apakah pengucapan Anda benar atau salah.
3. **Text-to-Speech (TTS):** Aplikasi dapat membacakan karakter Jepang dengan intonasi penutur asli (Native Speaker) untuk membantu *listening* Anda.
4. **Daftar Memori (Smart Review):** Setiap jawaban yang salah akan otomatis disimpan ke dalam "Daftar Memori", sehingga Anda bisa meninjau ulang dan fokus belajar pada karakter yang sulit Anda ingat.
5. **Akses Offline Penuh (PWA):** Aplikasi akan di-cache (disimpan) oleh browser. Anda bisa belajar bahasa Jepang di mana saja meskipun tidak ada koneksi internet.
6. **Desain Premium:** Menggunakan gaya *Glassmorphism* dan warna gelap (Dark Mode) modern yang memanjakan mata dan responsif di layar PC maupun Smartphone.

---

## 🛠️ Teknologi yang Digunakan

*   **HTML5 & CSS3** (Tanpa framework CSS eksternal seperti Bootstrap/Tailwind)
*   **Vanilla JavaScript** (Logika utama, Fetch API, DOM Manipulation)
*   **Web Speech API** (SpeechSynthesis & SpeechRecognition)
*   **Service Worker & Web App Manifest** (Untuk kapabilitas PWA & Offline)
*   **JSON** (Sebagai basis data statis karakter Jepang)

---

## 🚀 Cara Menjalankan Aplikasi

Karena KanaMaster menggunakan `Fetch API` dan akses mikrofon, aplikasi **tidak dapat** dijalankan hanya dengan klik ganda (double-click) pada file `index.html` karena pembatasan keamanan browser pada protokol `file://`. 

Anda wajib menjalankannya melalui **Local Web Server**. Berikut adalah cara termudahnya:

### Menggunakan VS Code (Rekomendasi)
1. Buka folder `KanaMaster` di Visual Studio Code.
2. Install ekstensi bernama **"Live Server"** (oleh Ritwick Dey).
3. Klik kanan pada file `index.html` dan pilih **"Open with Live Server"**.
4. Browser akan otomatis terbuka di `http://127.0.0.1:5500`.

### Menggunakan Node.js (Bagi Developer)
1. Buka Terminal di dalam folder `KanaMaster`.
2. Ketik perintah: `npx serve` atau `npm install -g http-server` lalu jalankan `http-server`.
3. Buka alamat `http://localhost:3000` atau `http://localhost:8080` di browser.

### Menggunakan Python
1. Buka Terminal / CMD di folder proyek.
2. Jalankan perintah: `python -m http.server`.
3. Buka browser di `http://localhost:8000`.

---

## 📂 Struktur Folder

```text
KanaMaster/
├── index.html           # Struktur halaman utama (UI)
├── css/
│   └── style.css        # Desain gaya aplikasi (Glassmorphism, Responsif)
├── js/
│   ├── app.js           # Logika aplikasi (state, fetch data, alur kuis)
│   └── speech.js        # Logika sistem Text-to-Speech & Speech Recognition
├── data/
│   ├── hiragana.json    # Database 46 karakter Hiragana
│   ├── katakana.json    # Database 46 karakter Katakana
│   └── kanji.json       # Database karakter Kanji (N5)
├── assets/
│   └── icons/           # Ikon aplikasi untuk PWA
├── manifest.json        # Konfigurasi PWA (Progressive Web App)
├── sw.js                # Service worker untuk mode caching offline
└── README.md            # Dokumentasi proyek (file ini)
```

---

## 📝 Catatan Khusus Mikrofon
Saat menggunakan fitur "Klik untuk Bicara", browser akan meminta izin (Permission) untuk menggunakan mikrofon Anda. Pastikan Anda mengklik **Allow (Izinkan)** agar aplikasi dapat memvalidasi suara Anda.

Selamat belajar bahasa Jepang dengan KanaMaster! 🎌 がんばってください！

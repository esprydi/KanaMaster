class SpeechService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.recognition = null;
        this.isSupported = true;

        // Inisialisasi Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            // Default bahasa Jepang untuk mendengarkan bacaan
            this.recognition.lang = 'ja-JP'; 
        } else {
            console.warn("Speech Recognition API tidak didukung di browser ini.");
            this.isSupported = false;
        }

        // Muat voices (browser butuh waktu sebentar untuk memuat ini)
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = () => {
                this.voices = this.synth.getVoices();
            };
        }
    }

    /**
     * Membacakan teks dengan Text-to-Speech
     * @param {string} text Teks bahasa Jepang
     * @param {string} lang Kode bahasa (default: ja-JP)
     */
    speak(text, lang = 'ja-JP') {
        if (this.synth.speaking) {
            this.synth.cancel();
        }

        const utterThis = new SpeechSynthesisUtterance(text);
        utterThis.lang = lang;
        utterThis.rate = 0.9; // Sedikit lebih lambat agar jelas
        
        // Coba cari suara spesifik jika tersedia
        const voices = this.synth.getVoices();
        const japaneseVoice = voices.find(v => v.lang === 'ja-JP');
        if (japaneseVoice) {
            utterThis.voice = japaneseVoice;
        }

        this.synth.speak(utterThis);
    }

    /**
     * Mendengarkan suara user dan membandingkan dengan jawaban yang diharapkan
     * @param {string|string[]} expected Romaji atau kana yang diharapkan
     * @param {function} onResult Callback(boolean isCorrect, string transcript)
     * @param {function} onStart Callback saat mulai mendengarkan
     * @param {function} onError Callback saat error
     * @param {function} onEnd Callback saat selesai mendengarkan
     */
    listen(expected, onResult, onStart, onError, onEnd) {
        if (!this.recognition) {
            onError("Browser tidak mendukung input suara.");
            return;
        }

        const expectedArray = Array.isArray(expected) ? expected : [expected.toLowerCase()];

        this.recognition.onstart = () => {
            if(onStart) onStart();
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase().trim();
            
            // Cek apakah transkrip (hasil suara Google) cocok dengan salah satu jawaban romaji/kana/arti
            const isMatch = expectedArray.some(exp => transcript.includes(exp));
            onResult(isMatch, transcript);
        };

        this.recognition.onerror = (event) => {
            let msg = 'Error input suara: ' + event.error;
            if (event.error === 'not-allowed') msg = "Izin mikrofon ditolak.";
            if (event.error === 'no-speech') msg = "Tidak ada suara terdeteksi.";
            onError(msg);
        };

        this.recognition.onnomatch = () => {
            onError("Suara tidak dikenali. Silakan bicara lebih jelas.");
        };

        this.recognition.onend = () => {
            if(onEnd) onEnd();
        };

        try {
            this.recognition.start();
        } catch (e) {
            this.recognition.stop();
            setTimeout(() => this.recognition.start(), 100);
        }
    }

    stopListening() {
        if (this.recognition) {
            this.recognition.stop();
        }
    }
}

// Ekspor instance global
window.speechService = new SpeechService();

document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const menuSection = document.getElementById('menu-section');
    const quizSection = document.getElementById('quiz-section');
    const memorySection = document.getElementById('memory-section');

    const menuCards = document.querySelectorAll('.menu-card:not(.memory-btn)');
    const memoryBtn = document.getElementById('memory-btn');
    const backBtn = document.getElementById('back-btn');
    const backMemoryBtn = document.getElementById('back-memory-btn');

    const quizCharacter = document.getElementById('quiz-character');
    const quizOptions = document.getElementById('quiz-options');
    const scoreDisplay = document.getElementById('score-display');
    const totalDisplay = document.getElementById('total-display');

    const listenBtn = document.getElementById('listen-btn');
    const voiceBtn = document.getElementById('voice-btn');
    const voiceStatus = document.getElementById('voice-status');
    const memoryGrid = document.getElementById('memory-grid');

    // --- State ---
    let currentMode = ''; // 'hiragana', 'katakana', 'kanji'
    let currentDataList = []; // Daftar soal yang sedang dimainkan
    let currentQuestion = null;
    let score = 0;
    let totalQuestions = 0;
    let memoryList = JSON.parse(localStorage.getItem('kanaMemory')) || [];

    // Tampilkan tombol memori jika ada data
    updateMemoryButton();

    // --- Event Listeners Menu ---
    menuCards.forEach(card => {
        card.addEventListener('click', async () => {
            const type = card.getAttribute('data-type');
            await loadQuizData(type);
        });
    });

    backBtn.addEventListener('click', showMenu);
    backMemoryBtn.addEventListener('click', showMenu);
    memoryBtn.addEventListener('click', showMemory);

    // --- Fungsi Navigasi ---
    function showMenu() {
        quizSection.classList.add('hidden-section');
        quizSection.classList.remove('active-section');
        memorySection.classList.add('hidden-section');
        memorySection.classList.remove('active-section');

        menuSection.classList.remove('hidden-section');
        menuSection.classList.add('active-section');

        updateMemoryButton();
    }

    function showQuiz() {
        menuSection.classList.add('hidden-section');
        menuSection.classList.remove('active-section');

        quizSection.classList.remove('hidden-section');
        quizSection.classList.add('active-section');
    }

    function showMemory() {
        menuSection.classList.add('hidden-section');
        menuSection.classList.remove('active-section');

        memorySection.classList.remove('hidden-section');
        memorySection.classList.add('active-section');
        renderMemoryGrid();
    }

    function updateMemoryButton() {
        if (memoryList.length > 0) {
            memoryBtn.style.display = 'block';
        } else {
            memoryBtn.style.display = 'none';
        }
    }

    // --- Logika Fetch Data ---
    async function loadQuizData(type) {
        currentMode = type;
        try {
            const response = await fetch(`./data/${type}.json`);
            const data = await response.json();

            // Acak data dan ambil subset (misal max 20 soal untuk 1 sesi agar tidak bosan)
            currentDataList = shuffleArray(data).slice(0, 20);

            score = 0;
            totalQuestions = 0;
            scoreDisplay.textContent = score;
            totalDisplay.textContent = currentDataList.length;

            showQuiz();
            nextQuestion();
        } catch (error) {
            console.error("Gagal memuat data:", error);
            alert("Terjadi kesalahan saat memuat data.");
        }
    }

    // --- Logika Quiz ---
    function nextQuestion() {
        if (currentDataList.length === 0) {
            alert(`Kuis Selesai! Skor Anda: ${score}/${totalQuestions}`);
            showMenu();
            return;
        }

        // Ambil 1 soal dari depan
        currentQuestion = currentDataList.shift();
        totalQuestions++;
        totalDisplay.textContent = parseInt(totalDisplay.textContent); // tetap nilai awal

        // Tampilkan karakter
        quizCharacter.textContent = currentQuestion.kana || currentQuestion.kanji;
        quizCharacter.style.color = "var(--text-main)";
        
        // Buat opsi pilihan ganda
        generateOptions();

        // Reset voice status
        voiceStatus.textContent = "Siap mendengarkan...";
        voiceStatus.style.color = "var(--text-muted)";
    }

    function generateOptions() {
        quizOptions.innerHTML = '';

        // Ambil jawaban yang benar
        let correctAnswer = currentMode.startsWith('kanji')
            ? currentQuestion.meaning
            : currentQuestion.romaji;

        let options = [correctAnswer];

        // Generate 3 opsi salah yang diacak (Dummy logic, ideally ambil dari data lain)
        const fakeAnswers = ["a", "ki", "su", "ne", "ha", "mi", "yo", "ru", "wa", "n"];
        const fakeMeanings = ["air", "api", "pohon", "emas", "bumi", "buku", "anjing", "kucing", "burung", "ikan"];

        const sourceFakes = currentMode.startsWith('kanji') ? fakeMeanings : fakeFakes(fakeAnswers);

        while (options.length < 4) {
            let r = sourceFakes[Math.floor(Math.random() * sourceFakes.length)];
            if (!options.includes(r)) options.push(r);
        }

        options = shuffleArray(options);

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.onclick = () => handleAnswer(opt === correctAnswer, btn);
            quizOptions.appendChild(btn);
        });
    }

    function fakeFakes(arr) { return arr; } // Simplifikasi

    function handleAnswer(isCorrect, btnElement) {
        // Disable semua opsi
        document.querySelectorAll('.option-btn').forEach(b => b.style.pointerEvents = 'none');

        if (isCorrect) {
            if (btnElement) btnElement.classList.add('correct');
            score++;
            scoreDisplay.textContent = score;

            // Kasih tau benar dengan suara kecil (opsional)
            setTimeout(nextQuestion, 1000);
        } else {
            if (btnElement) btnElement.classList.add('wrong');

            // Tandai jawaban yang benar
            let correctAnswer = currentMode.startsWith('kanji') ? currentQuestion.meaning : currentQuestion.romaji;
            document.querySelectorAll('.option-btn').forEach(b => {
                if (b.textContent === correctAnswer) b.classList.add('correct');
            });

            // Baca jawaban yang benar menggunakan TTS
            window.speechService.speak(currentQuestion.kana || currentQuestion.kanji);

            // Simpan ke memory list
            addToMemory(currentQuestion);

            setTimeout(nextQuestion, 2000);
        }
    }

    // --- Audio & Voice Input ---
    listenBtn.addEventListener('click', () => {
        const textToRead = currentQuestion.kana || currentQuestion.kanji;
        window.speechService.speak(textToRead);
    });

    voiceBtn.addEventListener('click', () => {
        if (voiceBtn.classList.contains('recording')) {
            stopVoice(); // Batalkan jika sedang merekam
        } else {
            startVoice();
        }
    });

    function startVoice() {
        if (!window.speechService.isSupported) {
            alert("Browser Anda tidak mendukung input suara.");
            return;
        }

        voiceBtn.classList.add('recording');
        voiceBtn.textContent = "🎙️ Sedang Mendengarkan...";

        let expected = [];
        if (currentMode.startsWith('kanji')) {
            expected = [...currentQuestion.onyomi, ...currentQuestion.kunyomi];
        } else {
            // Bisa harapkan kana langsung atau romaji
            expected = [currentQuestion.kana, currentQuestion.romaji];
        }

        window.speechService.listen(
            expected,
            (isCorrect, transcript) => {
                // Callback result
                if (isCorrect) {
                    voiceStatus.innerHTML = `<strong>✅ Benar!</strong> ("${transcript}")`;
                    voiceStatus.style.color = "var(--success)";
                    quizCharacter.style.color = "var(--success)";
                    handleAnswer(true, null);
                } else {
                    voiceStatus.innerHTML = `<strong>❌ Salah</strong> ("${transcript}"). Coba lagi!`;
                    voiceStatus.style.color = "var(--danger)";
                    
                    // Beri efek visual yang jelas (teks karakter jadi merah sesaat)
                    quizCharacter.style.color = "var(--danger)";
                    setTimeout(() => { quizCharacter.style.color = "var(--text-main)"; }, 1500);

                    // Simpan ke memori karena salah
                    addToMemory(currentQuestion);
                    // Baca jawaban yang benar menggunakan TTS
                    window.speechService.speak(currentQuestion.kana || currentQuestion.kanji);
                }
            },
            () => {
                // On start
                voiceStatus.textContent = "Mulai bicara sekarang...";
                voiceStatus.style.color = "var(--primary-color)";
            },
            (errorMsg) => {
                // On error / no match
                voiceStatus.innerHTML = `<strong>❌ Error:</strong> ${errorMsg}`;
                voiceStatus.style.color = "var(--danger)";
                quizCharacter.style.color = "var(--danger)";
                setTimeout(() => { quizCharacter.style.color = "var(--text-main)"; }, 1500);
            },
            () => {
                // On end (selesai mendengarkan)
                voiceBtn.classList.remove('recording');
                voiceBtn.textContent = "🎤 Klik untuk Bicara";
            }
        );
    }

    function stopVoice() {
        window.speechService.stopListening();
        voiceBtn.classList.remove('recording');
        voiceBtn.textContent = "🎤 Klik untuk Bicara";
        voiceStatus.textContent = "Dibatalkan.";
        voiceStatus.style.color = "var(--text-muted)";
    }

    // --- Memory Logic ---
    function addToMemory(item) {
        // Cek duplicate
        const exists = memoryList.find(m => m.kana === item.kana && m.kanji === item.kanji);
        if (!exists) {
            memoryList.push(item);
            localStorage.setItem('kanaMemory', JSON.stringify(memoryList));
        }
    }

    function renderMemoryGrid() {
        memoryGrid.innerHTML = '';
        if (memoryList.length === 0) {
            memoryGrid.innerHTML = '<p>Kerja bagus! Tidak ada memori salah.</p>';
            return;
        }

        memoryList.forEach(item => {
            const div = document.createElement('div');
            div.className = 'memory-item';
            div.innerHTML = `
                <div class="kana">${item.kana || item.kanji}</div>
                <div class="romaji">${item.romaji || item.meaning}</div>
            `;
            div.onclick = () => window.speechService.speak(item.kana || item.kanji);
            memoryGrid.appendChild(div);
        });
    }

    // --- Utilities ---
    function shuffleArray(array) {
        let curId = array.length;
        while (0 !== curId) {
            let randId = Math.floor(Math.random() * curId);
            curId -= 1;
            let tmp = array[curId];
            array[curId] = array[randId];
            array[randId] = tmp;
        }
        return array;
    }
});

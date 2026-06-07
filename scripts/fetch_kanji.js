const https = require('https');
const fs = require('fs');
const path = require('path');

const KANJI_DATA_URL = 'https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji.json';
const OUTPUT_DIR = path.join(__dirname, '../data');

// Fungsi pembantu konversi Katakana ke Hiragana
function katakanaToHiragana(str) {
    return str.replace(/[\u30a1-\u30f6]/g, function(match) {
        var chr = match.charCodeAt(0) - 0x60;
        return String.fromCharCode(chr);
    });
}

function cleanReadings(readings) {
    if (!readings) return [];
    return readings.map(r => katakanaToHiragana(r.replace(/[-.]/g, '')));
}

https.get(KANJI_DATA_URL, (res) => {
    let rawData = '';
    res.on('data', (chunk) => { rawData += chunk; });
    res.on('end', () => {
        try {
            const data = JSON.parse(rawData);
            const jlptLevels = {
                5: [], 4: [], 3: [], 2: [], 1: []
            };

            for (const kanji in data) {
                const info = data[kanji];
                const level = info.jlpt_new; // 5, 4, 3, 2, 1
                
                if (level && jlptLevels[level]) {
                    // Gunakan readings WaniKani jika ada karena lebih akurat dan dalam hiragana, 
                    // jika tidak ada, gunakan readings standar dan bersihkan.
                    let onyomi = info.wk_readings_on || cleanReadings(info.readings_on);
                    let kunyomi = info.wk_readings_kun || cleanReadings(info.readings_kun);
                    
                    jlptLevels[level].push({
                        kanji: kanji,
                        onyomi: onyomi,
                        kunyomi: kunyomi,
                        meaning: info.wk_meanings ? info.wk_meanings.join(", ") : (info.meanings ? info.meanings[0] : "N/A"),
                        level: `N${level}`
                    });
                }
            }

            // Simpan setiap level ke file JSON terpisah
            for (let i = 5; i >= 1; i--) {
                const filePath = path.join(OUTPUT_DIR, `kanji_n${i}.json`);
                fs.writeFileSync(filePath, JSON.stringify(jlptLevels[i], null, 2));
                console.log(`Saved N${i}: ${jlptLevels[i].length} kanji`);
            }
            console.log("Selesai mengunduh dan memproses data Kanji.");
        } catch (e) {
            console.error(e.message);
        }
    });
}).on('error', (e) => {
    console.error(`Got error: ${e.message}`);
});

const fs = require('fs');
const https = require('https');
const path = require('path');

const KANJI_N5_PATH = path.join(__dirname, '../data/kanji_n5.json');

async function translateText(text) {
    return new Promise((resolve, reject) => {
        // Hapus karakter khusus seperti ^ sebelum menerjemahkan
        const cleanText = text.replace(/\^/g, '');
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=id&dt=t&q=${encodeURIComponent(cleanText)}`;
        
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    // Ambil hasil terjemahan (kadang terpecah jadi beberapa kalimat)
                    let translated = '';
                    if (parsed[0]) {
                        parsed[0].forEach(part => {
                            if (part[0]) translated += part[0];
                        });
                    }
                    resolve(translated.trim() || cleanText);
                } catch (e) {
                    console.error("Error parsing translation for:", text);
                    resolve(cleanText); // fallback ke teks asli
                }
            });
        }).on('error', (e) => resolve(cleanText));
    });
}

// Helper untuk jeda agar tidak di-rate-limit
const delay = ms => new Promise(res => setTimeout(res, ms));

async function main() {
    console.log("Mulai menerjemahkan N5...");
    let data = JSON.parse(fs.readFileSync(KANJI_N5_PATH, 'utf8'));
    
    for (let i = 0; i < data.length; i++) {
        const original = data[i].meaning;
        const translated = await translateText(original);
        console.log(`[${i+1}/${data.length}] ${data[i].kanji}: ${original} -> ${translated}`);
        data[i].meaning = translated;
        await delay(300); // jeda 300ms
    }
    
    fs.writeFileSync(KANJI_N5_PATH, JSON.stringify(data, null, 2));
    console.log("Selesai menerjemahkan N5!");
}

main();

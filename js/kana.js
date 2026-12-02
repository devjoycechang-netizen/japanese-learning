
let kanaData = [];
let currentKanaType = "hiragana";
let currentCategory = "basic";

// 載入指定的假名資料
async function loadKana(type) {
    const container = document.getElementById("kanaContainer");

    try {
        let file;

        if (currentCategory === "dakuten") {
            file = type === "hiragana"
                ? "data/dakuten.json"
                : "data/katakana-dakuten.json";
        } else if (currentCategory === "youon") {
            file = type === "hiragana"
                ? "data/youon.json"
                : "data/katakana-youon.json";
        } else {
            file = type === "hiragana"
                ? "data/kana.json"
                : "data/katakana.json";
        }

        const response = await fetch(file);

        if (!response.ok) {
            throw new Error("無法讀取假名資料");
        }

        kanaData = await response.json();
        displayKana();

    } catch (error) {
        console.error(error);
        container.textContent = "假名載入失敗，請確認資料檔案。";
    }
}

// 切換平假名與片假名

function switchKana(type) {
    currentKanaType = type;

    document.querySelectorAll(".kana-tabs button").forEach(button => {
        button.classList.remove("active");
    });

    const buttons = document.querySelectorAll(".kana-tabs button");

    if (type === "hiragana") {
        buttons[0].classList.add("active");
    } else {
        buttons[1].classList.add("active");
    }

    loadKana(type);
}

// 切換基本假名與濁音
function switchCategory(category) {
    currentCategory = category;

    document.querySelectorAll(".kana-category button").forEach(button => {
        button.classList.remove("category-active");
    });

    const selectedButton = document.querySelector(
        `.kana-category button[onclick="switchCategory('${category}')"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("category-active");
    }

    loadKana(currentKanaType);
}


// 顯示假名
function displayKana() {
    const container = document.getElementById("kanaContainer");
    container.innerHTML = "";

    let groups = [];

    // 基本假名
    if (currentCategory === "basic") {
        groups = [
            { name: "あ行", katakanaName: "ア行", hira: "あいうえお", kata: "アイウエオ" },
            { name: "か行", katakanaName: "カ行", hira: "かきくけこ", kata: "カキクケコ" },
            { name: "さ行", katakanaName: "サ行", hira: "さしすせそ", kata: "サシスセソ" },
            { name: "た行", katakanaName: "タ行", hira: "たちつてと", kata: "タチツテト" },
            { name: "な行", katakanaName: "ナ行", hira: "なにぬねの", kata: "ナニヌネノ" },
            { name: "は行", katakanaName: "ハ行", hira: "はひふへほ", kata: "ハヒフヘホ" },
            { name: "ま行", katakanaName: "マ行", hira: "まみむめも", kata: "マミムメモ" },
            { name: "や行", katakanaName: "ヤ行", hira: "やゆよ", kata: "ヤユヨ" },
            { name: "ら行", katakanaName: "ラ行", hira: "らりるれろ", kata: "ラリルレロ" },
            { name: "わ行", katakanaName: "ワ行", hira: "わを", kata: "ワヲ" },
            { name: "ん", katakanaName: "ン", hira: "ん", kata: "ン" }
        ];
    }

    // 濁音與半濁音
    else if (currentCategory === "dakuten") {
        groups = [
            { name: "が行", katakanaName: "ガ行", hira: "がぎぐげご", kata: "ガギグゲゴ" },
            { name: "ざ行", katakanaName: "ザ行", hira: "ざじずぜぞ", kata: "ザジズゼゾ" },
            { name: "だ行", katakanaName: "ダ行", hira: "だぢづでど", kata: "ダヂヅデド" },
            { name: "ば行", katakanaName: "バ行", hira: "ばびぶべぼ", kata: "バビブベボ" },
            { name: "ぱ行", katakanaName: "パ行", hira: "ぱぴぷぺぽ", kata: "パピプペポ" }
        ];
    }

    // 拗音
    else if (currentCategory === "youon") {
        groups = [
            { name: "きゃ行", katakanaName: "キャ行", hira: "きゃきゅきょ", kata: "キャキュキョ" },
            { name: "しゃ行", katakanaName: "シャ行", hira: "しゃしゅしょ", kata: "シャシュショ" },
            { name: "ちゃ行", katakanaName: "チャ行", hira: "ちゃちゅちょ", kata: "チャチュチョ" },
            { name: "にゃ行", katakanaName: "ニャ行", hira: "にゃにゅにょ", kata: "ニャニュニョ" },
            { name: "ひゃ行", katakanaName: "ヒャ行", hira: "ひゃひゅひょ", kata: "ヒャヒュヒョ" },
            { name: "みゃ行", katakanaName: "ミャ行", hira: "みゃみゅみょ", kata: "ミャミュミョ" },
            { name: "りゃ行", katakanaName: "リャ行", hira: "りゃりゅりょ", kata: "リャリュリョ" },
            { name: "ぎゃ行", katakanaName: "ギャ行", hira: "ぎゃぎゅぎょ", kata: "ギャギュギョ" },
            { name: "じゃ行", katakanaName: "ジャ行", hira: "じゃじゅじょ", kata: "ジャジュジョ" },
            { name: "びゃ行", katakanaName: "ビャ行", hira: "びゃびゅびょ", kata: "ビャビュビョ" },
            { name: "ぴゃ行", katakanaName: "ピャ行", hira: "ぴゃぴゅぴょ", kata: "ピャピュピョ" }
        ];
    }

    groups.forEach(group => {
        const title = document.createElement("h3");

        title.textContent = currentKanaType === "hiragana"
            ? group.name
            : group.katakanaName;

        container.appendChild(title);

        const grid = document.createElement("div");
        grid.className = "kana-grid";

        const characters = currentKanaType === "hiragana"
            ? group.hira
            : group.kata;

        // 拗音每個字是兩個假名組成
        const characterLength = currentCategory === "youon" ? 2 : 1;

        for (let i = 0; i < characters.length; i += characterLength) {
            const character = characters.slice(i, i + characterLength);

            const kana = kanaData.find(item => item.character === character);

            if (!kana) continue;

            const button = document.createElement("button");

            button.className = "kana-card";

            button.innerHTML = `
                <span class="kana-character">${kana.character}</span>
                <small class="kana-romaji">${kana.romaji}</small>

                <div class="kana-details">
                    <span>${kana.word}</span>
                    <small>${kana.meaning}</small>
                </div>
            `;

            // 點擊假名直接播放
            button.addEventListener("click", () => {
                document.querySelectorAll(".kana-card").forEach(card => {
                    card.classList.remove("selected");
                });

                button.classList.add("selected");

                speakKana(kana.character);
            });

            grid.appendChild(button);
        }

        container.appendChild(grid);
    });
}

// 顯示單一假名資訊
function showKana(character, romaji, word, meaning) {
    document.getElementById("kanaCharacter").textContent = character;
    document.getElementById("kanaRomaji").textContent = romaji;
    document.getElementById("kanaWord").textContent = word;
    document.getElementById("kanaMeaning").textContent = meaning;
}

// 播放日文發音
function speakKana() {
    const character = document.getElementById("kanaCharacter").textContent;

    const speech = new SpeechSynthesisUtterance(character);
    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 網頁載入時先顯示平假名
switchKana("hiragana");

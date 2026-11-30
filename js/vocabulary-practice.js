
let practiceWords = [];
let currentWordIndex = 0;
let isCardFlipped = false;
let familiarWords = JSON.parse(
    localStorage.getItem("familiarWords") || "[]"
);

let unfamiliarWords = JSON.parse(
    localStorage.getItem("unfamiliarWords") || "[]"
);

// 載入單字資料
async function loadPracticeWords() {
    try {
        const response = await fetch("data/vocabulary.json");

        if (!response.ok) {
            throw new Error("無法讀取單字資料");
        }

        practiceWords = await response.json();
        updatePracticeStats();

        displayPracticeWord();

    } catch (error) {
        console.error(error);
        document.getElementById("practiceWord").textContent =
            "單字載入失敗";
    }
}

// 顯示目前單字
function displayPracticeWord() {
    if (practiceWords.length === 0) return;

    const word = practiceWords[currentWordIndex];

    document.getElementById("practiceWord").textContent = word.word;
    document.getElementById("practiceRomaji").textContent = word.romaji;
    document.getElementById("practiceMeaning").textContent = word.meaning;
    document.getElementById("practiceExample").textContent = word.example;
    document.getElementById("practiceExampleMeaning").textContent =
        word.exampleMeaning;

    document.getElementById("practiceProgress").textContent =
        `${currentWordIndex + 1} / ${practiceWords.length}`;

    // 切換單字時，卡片回到正面
    isCardFlipped = false;
    document.getElementById("practiceCard").classList.remove("flipped");
}

// 翻牌
function flipCard() {
    isCardFlipped = !isCardFlipped;

    document.getElementById("practiceCard").classList.toggle("flipped");
}

// 上一個單字
function previousWord() {
    if (practiceWords.length === 0) return;

    currentWordIndex--;

    if (currentWordIndex < 0) {
        currentWordIndex = practiceWords.length - 1;
    }

    displayPracticeWord();
}

// 下一個單字
function nextWord() {
    if (practiceWords.length === 0) return;

    currentWordIndex++;

    if (currentWordIndex >= practiceWords.length) {
        currentWordIndex = 0;
    }

    displayPracticeWord();
}

// 播放日文發音
function speakPracticeWord() {
    if (practiceWords.length === 0) return;

    const word = practiceWords[currentWordIndex].word;

    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 記錄熟悉程度（下一階段會加入統計）
function markWord(isFamiliar) {
    const word = practiceWords[currentWordIndex];

    if (!word) return;

    // 移除原本的紀錄
    familiarWords = familiarWords.filter(item => item !== word.word);
    unfamiliarWords = unfamiliarWords.filter(item => item !== word.word);

    // 加入最新紀錄
    if (isFamiliar) {
        familiarWords.push(word.word);
    } else {
        unfamiliarWords.push(word.word);
    }

    // 儲存紀錄
    localStorage.setItem("familiarWords", JSON.stringify(familiarWords));
    localStorage.setItem("unfamiliarWords", JSON.stringify(unfamiliarWords));

    // 立即更新統計
    updatePracticeStats();

    // 顯示提示視窗
    document.getElementById("resultIcon").textContent =
        isFamiliar ? "🌟" : "🌸";

    document.getElementById("resultTitle").textContent =
        isFamiliar ? "太棒了！" : "沒關係，再接再厲！";

    document.getElementById("resultWord").textContent =
        `${word.word}（${word.romaji}）`;

    document.getElementById("resultMessage").textContent =
        isFamiliar
            ? `你已經記住「${word.meaning}」了！繼續保持！`
            : `「${word.meaning}」還不熟悉也沒關係，多練習幾次就會了！`;

    document.getElementById("resultModal").classList.add("show");
}

function closeResultModal() {
    document.getElementById("resultModal").classList.remove("show");
    nextWord();
}

// 更新學習統計
function updatePracticeStats() {
    document.getElementById("totalWords").textContent =
        practiceWords.length;

    document.getElementById("familiarCount").textContent =
        familiarWords.length;

    document.getElementById("unfamiliarCount").textContent =
        unfamiliarWords.length;
}

// 隨機抽取單字
function randomWord() {
    if (practiceWords.length === 0) return;

    let randomIndex;

    if (practiceWords.length === 1) {
        randomIndex = 0;
    } else {
        do {
            randomIndex = Math.floor(Math.random() * practiceWords.length);
        } while (randomIndex === currentWordIndex);
    }

    currentWordIndex = randomIndex;
    displayPracticeWord();
}

// 複習還不熟悉的單字
function practiceUnfamiliarWords() {
    if (unfamiliarWords.length === 0) {
        document.getElementById("resultIcon").textContent = "🌸";
        document.getElementById("resultTitle").textContent = "目前沒有不熟單字";
        document.getElementById("resultWord").textContent = "";
        document.getElementById("resultMessage").textContent =
            "太棒了！目前沒有標記為「還不熟悉」的單字。";

        document.getElementById("resultModal").classList.add("show");
        return;
    }

    const randomWord =
        unfamiliarWords[
            Math.floor(Math.random() * unfamiliarWords.length)
        ];

    const index = practiceWords.findIndex(
        item => item.word === randomWord
    );

    if (index !== -1) {
        currentWordIndex = index;
        displayPracticeWord();
    }
}

// 啟動
loadPracticeWords();

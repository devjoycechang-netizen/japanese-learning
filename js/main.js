function startKana() {
    window.location.href = "kana.html";
}

// 前往五十音練習
function startKanaPractice() {
    location.href = "kana-practice.html";
}

function startKanaHandwriting() {
    location.href = "kana-handwriting.html";
}

function startKanaHandwritingQuiz() {
    location.href = "kana-handwriting-quiz.html";
}

function startVocabulary() {
    window.location.href = "vocabulary.html";
}

function startGrammar() {
    location.href = "grammar.html";
}

function startQuiz() {
    alert("測驗功能準備中！");
}

function startPronunciation() {
    window.location.href = "pronunciation.html";
}

// 更新首頁單字學習進度
async function updateVocabularyProgress() {
    try {
        const response = await fetch("data/vocabulary.json");

        if (!response.ok) {
            throw new Error("無法讀取單字資料");
        }

        const vocabularyData = await response.json();

        const familiarWords = JSON.parse(
            localStorage.getItem("familiarWords") || "[]"
        );

        const totalWords = vocabularyData.length;

        // 只計算目前單字資料中已經標記為熟悉的單字
        const familiarCount = vocabularyData.filter(
            item => familiarWords.includes(item.word)
        ).length;

        const progress = totalWords === 0
            ? 0
            : Math.round((familiarCount / totalWords) * 100);

        document.getElementById("vocabularyProgressBar").style.width =
            progress + "%";

        document.getElementById("vocabularyProgressText").textContent =
            progress + "%";
        document.getElementById("vocabularyProgressCount").textContent =
        `${familiarCount} / ${totalWords} 個`;

    } catch (error) {
        console.error("更新單字進度失敗：", error);
    }
}

// 載入首頁進度
updateVocabularyProgress();
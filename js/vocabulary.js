
let vocabularyData = [];
let currentVocabulary = "all";

// 載入單字資料
async function loadVocabulary() {
    const container = document.getElementById("vocabularyContainer");

    try {
        const response = await fetch("data/vocabulary.json");

        if (!response.ok) {
            throw new Error("無法讀取單字資料");
        }

        vocabularyData = await response.json();

        displayVocabulary();

    } catch (error) {
        console.error(error);
        container.textContent = "單字載入失敗，請確認資料檔案。";
    }
}

// 切換單字分類
function switchVocabulary(category) {
    currentVocabulary = category;

    document.querySelectorAll(".vocabulary-tabs button").forEach(button => {
        button.classList.remove("active");
    });

    const selectedButton = document.querySelector(
        `.vocabulary-tabs button[onclick="switchVocabulary('${category}')"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    displayVocabulary();
}

// 顯示單字
function displayVocabulary() {
    const container = document.getElementById("vocabularyContainer");

    let words = vocabularyData;

    if (currentVocabulary !== "all") {
        words = vocabularyData.filter(item => {
            return item.category === currentVocabulary;
        });
    }

    if (words.length === 0) {
        container.textContent = "目前沒有單字資料。";
        return;
    }

    let html = '<div class="vocabulary-list">';

    words.forEach(item => {
        html += `
            <div class="vocabulary-card">
                <h2>${item.word}</h2>
                <p class="vocabulary-romaji">${item.romaji}</p>
                <h3>${item.meaning}</h3>

                <div class="vocabulary-example">
                    <p>${item.example}</p>
                    <p>${item.exampleMeaning}</p>
                </div>

                <button onclick="speakVocabulary('${item.word}')">
                    🔊 聽發音
                </button>
            </div>
        `;
    });

    html += "</div>";

    container.innerHTML = html;
}

// 播放單字發音
function speakVocabulary(word) {
    const speech = new SpeechSynthesisUtterance(word);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 頁面載入時執行
loadVocabulary();


let vocabularyData = [];
let currentVocabularyCategory = "all";

// 載入單字資料
async function loadVocabulary() {
    try {
        const response = await fetch("data/vocabulary.json");

        if (!response.ok) {
            throw new Error("無法載入單字資料");
        }

        vocabularyData = await response.json();

        displayVocabularyTabs();
        displayVocabulary("all");

    } catch (error) {
        document.getElementById("vocabularyContainer").innerHTML =
            "<p>單字資料載入失敗，請重新整理頁面。</p>";

        console.error(error);
    }
}

// HTML 特殊字元處理
function escapeVocabularyHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// 建立分類按鈕
function displayVocabularyTabs() {
    const tabsContainer = document.getElementById("vocabularyTabs");

    if (!tabsContainer) return;

    const categories = [];

    vocabularyData.forEach(item => {
        if (!categories.some(category => category.id === item.category)) {
            categories.push({
                id: item.category,
                name: item.categoryName || item.category
            });
        }
    });

    tabsContainer.innerHTML = `
        <button
            class="active"
            data-category="all">
            全部單字 (${vocabularyData.length})
        </button>

        ${categories.map(category => {
            const count = vocabularyData.filter(
                item => item.category === category.id
            ).length;

            return `
                <button data-category="${escapeVocabularyHTML(category.id)}">
                    ${escapeVocabularyHTML(category.name)} (${count})
                </button>
            `;
        }).join("")}
    `;

    tabsContainer.addEventListener("click", function(event) {
        const button = event.target.closest("button[data-category]");

        if (!button) return;

        switchVocabulary(button.dataset.category);
    });
}

// 切換分類
function switchVocabulary(category) {
    currentVocabularyCategory = category;

    document.querySelectorAll(".vocabulary-tabs button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === category
        );
    });

    displayVocabulary(category);
}

// 顯示單字
function displayVocabulary(category = "all") {
    const container = document.getElementById("vocabularyContainer");

    const filteredWords = category === "all"
        ? vocabularyData
        : vocabularyData.filter(item => item.category === category);

    if (filteredWords.length === 0) {
        container.innerHTML = "<p>目前沒有單字資料。</p>";
        return;
    }

    container.innerHTML = `
        <div class="vocabulary-list">

            ${filteredWords.map(item => `
                <div class="vocabulary-card">

                    <div class="vocabulary-card-header">

                        <h2 class="vocabulary-word">
                            ${escapeVocabularyHTML(item.word)}
                        </h2>

                        <span class="vocabulary-part-of-speech">
                            ${escapeVocabularyHTML(item.partOfSpeech || "單字")}
                        </span>

                    </div>

                    <p class="vocabulary-kana">
                        ${escapeVocabularyHTML(item.kana || "")}
                    </p>

                    <p class="vocabulary-romaji">
                        ${escapeVocabularyHTML(item.romaji || "")}
                    </p>

                    <p class="vocabulary-meaning">
                        ${escapeVocabularyHTML(item.meaning)}
                    </p>

                    <button
                        class="vocabulary-speak-button"
                        data-speak="${escapeVocabularyHTML(item.word)}">
                        🔊 單字發音
                    </button>

                    <div class="vocabulary-example">

                        <p class="vocabulary-example-title">📝 例句</p>

                        <p class="vocabulary-example-japanese">
                            ${escapeVocabularyHTML(item.example || "")}
                        </p>

                        <p class="vocabulary-example-reading">
                            ${escapeVocabularyHTML(item.exampleReading || "")}
                        </p>

                        <p class="vocabulary-example-meaning">
                            ${escapeVocabularyHTML(item.exampleMeaning || "")}
                        </p>

                        <button
                            class="vocabulary-example-speak"
                            data-speak="${escapeVocabularyHTML(item.example || "")}">
                            🔊 例句發音
                        </button>

                    </div>

                </div>
            `).join("")}

        </div>
    `;
}

// 單字發音
function speakVocabulary(word) {
    const speech = new SpeechSynthesisUtterance(word);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 例句發音
function speakVocabularyExample(sentence) {
    const speech = new SpeechSynthesisUtterance(sentence);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 單字卡片語音按鈕事件
document.addEventListener("click", function(event) {
    const button = event.target.closest("[data-speak]");

    if (!button) return;

    const text = button.dataset.speak;

    if (text) {
        speakVocabulary(text);
    }
});

// 頁面載入
loadVocabulary();

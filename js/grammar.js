let grammarData = [];

// 展開或收合例句拆解
function toggleBreakdown(button) {

    const breakdown = button.nextElementSibling;

    if (breakdown.style.display === "none") {
        breakdown.style.display = "block";
        button.textContent = "收起例句拆解 ▲";
    } else {
        breakdown.style.display = "none";
        button.textContent = "查看例句拆解 ▼";
    }
}

// 載入文法資料
async function loadGrammar() {

    try {

        const response = await fetch("data/grammar.json");

        if (!response.ok) {
            throw new Error("無法讀取文法資料");
        }

        grammarData = await response.json();

        displayGrammar();

    } catch (error) {

        console.error(error);

        document.getElementById("grammarContainer").textContent =
            "文法資料載入失敗。";
    }
}


// 顯示文法
function displayGrammar(category = "basic") {

    const container = document.getElementById("grammarContainer");

    container.innerHTML = "";

    const filteredGrammar = grammarData.filter(
        grammar => grammar.category === category
    );

    filteredGrammar.forEach(grammar => {

        const card = document.createElement("div");

        card.className = "grammar-card";

        card.innerHTML = `
            <h2>${grammar.title}</h2>

            <p class="grammar-meaning">
                ${grammar.meaning}
            </p>

            <p class="grammar-explanation">
                ${grammar.explanation}
            </p>

            <p class="grammar-usage">
                <strong>使用方式：</strong>
                ${grammar.usage || ""}
            </p>

            <div class="grammar-example">
                <p class="grammar-example-japanese">
                    ${grammar.example}
                </p>

                <p class="grammar-example-reading">
                    ${grammar.reading || ""}
                </p>

                <small>${grammar.translation}</small>

                <button
                    class="grammar-speak-button"
                    onclick="speakGrammar('${grammar.example}')">
                    🔊 播放發音
                </button>
            </div>

            <button
                class="grammar-breakdown-button"
                onclick="toggleBreakdown(this)">
                查看例句拆解 ▼
            </button>

            <div class="grammar-breakdown" style="display: none;">
                ${(grammar.breakdown || []).map(item => `
                    <div class="grammar-breakdown-item">
                        <strong>${item.word}</strong>
                        <span>${item.meaning}</span>
                    </div>
                `).join("")}
            </div>
        `;

        container.appendChild(card);
    });
}

function switchGrammarCategory(category) {

    document
        .querySelectorAll(".grammar-category button")
        .forEach(button => {
            button.classList.remove("grammar-category-active");
        });

    const selectedButton = document.querySelector(
        `.grammar-category button[data-category="${category}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("grammar-category-active");
    }

    displayGrammar(category);
}

// 播放文法例句
function speakGrammar(sentence) {

    const speech = new SpeechSynthesisUtterance(sentence);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

loadGrammar();

let pronunciationData = [];
let currentPronunciation = "sokuon";

// 載入發音規則資料
async function loadPronunciation() {
    const container = document.getElementById("pronunciationContainer");

    try {
        const response = await fetch("data/pronunciation.json");

        if (!response.ok) {
            throw new Error("無法讀取發音資料");
        }

        pronunciationData = await response.json();

        displayPronunciation();

    } catch (error) {
        console.error(error);
        container.textContent = "發音資料載入失敗，請確認資料檔案。";
    }
}

// 切換促音與長音
function switchPronunciation(type) {
    currentPronunciation = type;

    document.querySelectorAll(".pronunciation-tabs button").forEach(button => {
        button.classList.remove("active");
    });

    const selectedButton = document.querySelector(
        `.pronunciation-tabs button[onclick="switchPronunciation('${type}')"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    displayPronunciation();
}

// 顯示發音規則
function displayPronunciation() {
    const container = document.getElementById("pronunciationContainer");

    const data = pronunciationData.find(
        item => item.type === currentPronunciation
    );

    if (!data) {
        container.textContent = "找不到發音資料。";
        return;
    }

    let html = `
        <h3>${data.name}</h3>
        <p>${data.description}</p>
        <div class="pronunciation-list">
    `;

    data.examples.forEach(example => {
        html += `
            <div class="pronunciation-card">
                <h2>${example.word}</h2>
                <p>羅馬拼音：${example.romaji}</p>
                <p>中文意思：${example.meaning}</p>
                <p>${example.note}</p>
                <button onclick="speakWord('${example.word}')">
                    🔊 聽發音
                </button>
            </div>
        `;
    });

    html += "</div>";

    container.innerHTML = html;
}

// 播放日文發音
function speakWord(word) {
    const speech = new SpeechSynthesisUtterance(word);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 頁面載入時執行
loadPronunciation();

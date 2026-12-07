let strokeOrderRequest = 0;

const handwritingFiles = {
    "hiragana": "data/kana.json",
    "katakana": "data/katakana.json",
    "hiragana-dakuten": "data/dakuten.json",
    "katakana-dakuten": "data/katakana-dakuten.json",
    "hiragana-youon": "data/youon.json",
    "katakana-youon": "data/katakana-youon.json"
};

let handwritingData = [];
let currentCategory = "hiragana";
let currentIndex = 0;
let currentMode = "trace";

const canvas = document.getElementById("handwritingCanvas");
const ctx = canvas.getContext("2d");

let isDrawing = false;
let hasDrawn = false;

const completedKey = "kanaHandwritingCompleted";

let completedRecords = JSON.parse(
    localStorage.getItem(completedKey) || "[]"
);

// 載入分類資料
async function loadHandwritingData(category) {
    currentCategory = category;
    currentIndex = 0;

    try {
        const response = await fetch(handwritingFiles[category]);

        if (!response.ok) {
            throw new Error("無法載入假名資料");
        }

        handwritingData = await response.json();

        if (!handwritingData.length) {
            throw new Error("目前沒有假名資料");
        }

        displayHandwritingCharacter();

    } catch (error) {
        document.getElementById("targetCharacter").textContent =
            "資料載入失敗";

        console.error(error);
    }
}

// 顯示目前假名
function displayHandwritingCharacter() {
    const item = handwritingData[currentIndex];

    if (!item) return;

    document.getElementById("targetCharacter").textContent =
        item.character;

    document.getElementById("targetRomaji").textContent =
        item.romaji || "";

    document.getElementById("targetWord").textContent =
        item.word || "";

    document.getElementById("targetMeaning").textContent =
        item.meaning || "";

    document.getElementById("handwritingGuide").textContent =
        currentMode === "trace" ? item.character : "";

    document.getElementById("referenceCharacter").textContent =
        item.character;

    document.getElementById("referenceRomaji").textContent =
        item.romaji || "";

    document.getElementById("handwritingPosition").textContent =
        `第 ${currentIndex + 1} / ${handwritingData.length} 個`;

    document.getElementById("handwritingProgress").textContent =
        `已完成 ${getCompletedCount()} 個`;

    clearCanvas();

    loadStrokeOrder(item.character);
}

// 計算已完成數量
function getCompletedCount() {
    return completedRecords.filter(
        record => record.category === currentCategory
    ).length;
}

// 切換分類
document.querySelectorAll(".handwriting-category button")
    .forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(
                ".handwriting-category button"
            ).forEach(item => item.classList.remove("active"));

            button.classList.add("active");

            loadHandwritingData(button.dataset.category);
        });
    });

// 切換描紅與自由手寫
document.querySelectorAll(".handwriting-mode button")
    .forEach(button => {
        button.addEventListener("click", () => {
            currentMode = button.dataset.mode;

            document.querySelectorAll(
                ".handwriting-mode button"
            ).forEach(item => item.classList.remove("active"));

            button.classList.add("active");

            document.getElementById(
                "handwritingGuide"
            ).textContent = currentMode === "trace"
                ? handwritingData[currentIndex].character
                : "";

            document.getElementById(
                "handwritingInstruction"
            ).textContent = currentMode === "trace"
                ? "請沿著淡色字形描寫假名。"
                : "請自己寫出上方顯示的假名。";

            clearCanvas();
        });
    });

// 設定畫布尺寸
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#c66f91";
}

function getCanvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

// 開始書寫
canvas.addEventListener("pointerdown", event => {
    event.preventDefault();

    isDrawing = true;
    hasDrawn = true;

    canvas.setPointerCapture(event.pointerId);

    const position = getCanvasPosition(event);

    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
});

// 書寫中
canvas.addEventListener("pointermove", event => {
    if (!isDrawing) return;

    event.preventDefault();

    const position = getCanvasPosition(event);

    ctx.lineTo(position.x, position.y);
    ctx.stroke();
});

// 結束書寫
function stopDrawing() {
    isDrawing = false;
    ctx.beginPath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// 清除畫布
function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawn = false;
}

// 清除按鈕
document.getElementById("clearCanvasButton")
    .addEventListener("click", clearCanvas);

// 上一個假名
document.getElementById("previousCharacterButton")
    .addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            displayHandwritingCharacter();
        }
    });

// 下一個假名
document.getElementById("nextCharacterButton")
    .addEventListener("click", () => {
        if (currentIndex < handwritingData.length - 1) {
            currentIndex++;
            displayHandwritingCharacter();
        }
    });

// 播放發音
document.getElementById("speakCharacterButton")
    .addEventListener("click", () => {
        const item = handwritingData[currentIndex];

        if (!item) return;

        const speech = new SpeechSynthesisUtterance(
            item.character
        );

        speech.lang = "ja-JP";
        speech.rate = 0.8;

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(speech);
    });

// 完成練習
document.getElementById("completePracticeButton")
    .addEventListener("click", () => {
        const item = handwritingData[currentIndex];

        if (!item) return;

        if (!hasDrawn) {
            alert("請先完成手寫，再標記為已完成喔！");
            return;
        }

        const exists = completedRecords.some(record =>
            record.category === currentCategory &&
            record.character === item.character
        );

        if (!exists) {
            completedRecords.push({
                category: currentCategory,
                character: item.character
            });

            localStorage.setItem(
                completedKey,
                JSON.stringify(completedRecords)
            );
        }

        document.getElementById(
            "handwritingProgress"
        ).textContent = `已完成 ${getCompletedCount()} 個`;

        alert("太棒了！這個假名已完成練習！");
    });

// 初始化
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
loadHandwritingData("hiragana");

// 載入假名筆順動畫
async function loadStrokeOrder(character) {
    const display = document.getElementById("strokeOrderDisplay");

    const requestId = ++strokeOrderRequest;

    display.innerHTML = "<p>正在載入筆順動畫...</p>";

    try {
        const characters = Array.from(character);
        const svgContents = [];

        // 逐一取得假名的筆順 SVG
        for (const char of characters) {
            const code = char.codePointAt(0);

            const url =
                `https://raw.githubusercontent.com/parsimonhi/animCJK/master/svgsJaKana/${code}.svg`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`找不到 ${char} 的筆順資料`);
            }

            const svgText = await response.text();

            svgContents.push(svgText);
        }

        // 避免切換假名後，舊動畫覆蓋新動畫
        if (requestId !== strokeOrderRequest) return;

        display.innerHTML = "";

        svgContents.forEach(svgText => {
            const wrapper = document.createElement("div");

            wrapper.className = "stroke-order-character";
            wrapper.innerHTML = svgText;

            display.appendChild(wrapper);
        });

    } catch (error) {
        if (requestId !== strokeOrderRequest) return;

        display.innerHTML = `
            <p class="stroke-order-error">
                暫時無法載入這個假名的筆順動畫。
                請確認網路連線後重新播放。
            </p>
        `;

        console.error("筆順動畫載入失敗：", error);
    }
}

// 手動重新播放筆順
document.getElementById("playStrokeOrderButton")
    .addEventListener("click", () => {
        const item = handwritingData[currentIndex];

        if (item) {
            loadStrokeOrder(item.character);
        }
    });
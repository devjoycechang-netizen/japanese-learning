const dataFiles = {
    hiragana: {
        basic: "data/kana.json",
        dakuten: "data/dakuten.json",
        youon: "data/youon.json"
    },
    katakana: {
        basic: "data/katakana.json",
        dakuten: "data/katakana-dakuten.json",
        youon: "data/katakana-youon.json"
    }
};

const quizSetup = document.getElementById("quizSetup");
const quizArea = document.getElementById("quizArea");
const quizResult = document.getElementById("quizResult");

const kanaType = document.getElementById("kanaType");
const kanaScope = document.getElementById("kanaScope");
const questionType = document.getElementById("questionType");
const questionCount = document.getElementById("questionCount");

const setupMessage = document.getElementById("setupMessage");
const startQuizButton = document.getElementById("startQuizButton");

const questionNumber = document.getElementById("questionNumber");
const questionTotal = document.getElementById("questionTotal");
const questionInstruction = document.getElementById("questionInstruction");
const questionPrompt = document.getElementById("questionPrompt");

const handwritingAnswerArea =
    document.getElementById("handwritingAnswerArea");
const romajiAnswerArea =
    document.getElementById("romajiAnswerArea");

const quizCanvas = document.getElementById("quizCanvas");
const ctx = quizCanvas.getContext("2d");

const clearCanvasButton =
    document.getElementById("clearCanvasButton");
const showAnswerButton =
    document.getElementById("showAnswerButton");
const answerReveal =
    document.getElementById("answerReveal");
const correctAnswer =
    document.getElementById("correctAnswer");

const markCorrectButton =
    document.getElementById("markCorrectButton");
const markWrongButton =
    document.getElementById("markWrongButton");

const romajiInput = document.getElementById("romajiInput");
const checkRomajiButton =
    document.getElementById("checkRomajiButton");
const romajiFeedback =
    document.getElementById("romajiFeedback");
const nextRomajiButton =
    document.getElementById("nextRomajiButton");

const correctCount = document.getElementById("correctCount");
const wrongCount = document.getElementById("wrongCount");

const quitQuizButton = document.getElementById("quitQuizButton");
const retryQuizButton = document.getElementById("retryQuizButton");
const backSetupButton = document.getElementById("backSetupButton");

let allQuestions = [];
let quizQuestions = [];
let currentIndex = 0;
let correctTotal = 0;
let wrongTotal = 0;
let wrongQuestions = [];
let currentQuestion = null;
let isAnswered = false;
let canvasDrawing = false;

let canvasWidth = 0;
let canvasHeight = 0;

// 載入選擇範圍的假名資料
async function loadQuestions() {
    const type = kanaType.value;
    const scope = kanaScope.value;
    const files = dataFiles[type];

    let selectedFiles = [];

    if (scope === "all") {
        selectedFiles = Object.values(files);
    } else {
        selectedFiles = [files[scope]];
    }

    const results = await Promise.all(
        selectedFiles.map(async file => {
            const response = await fetch(file);

            if (!response.ok) {
                throw new Error(`無法載入資料：${file}`);
            }

            return response.json();
        })
    );

    return results.flat().filter(item =>
        item.character && item.romaji
    );
}

// 隨機排序
function shuffleQuestions(list) {
    const shuffled = [...list];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// 開始測驗
async function startQuiz() {
    startQuizButton.disabled = true;
    setupMessage.textContent = "正在載入題目……";

    try {
        allQuestions = await loadQuestions();

        if (allQuestions.length === 0) {
            throw new Error("目前選擇的範圍沒有可用題目。");
        }

        const shuffled = shuffleQuestions(allQuestions);
        const count = questionCount.value;

        quizQuestions = count === "all"
            ? shuffled
            : shuffled.slice(0, Number(count));

        currentIndex = 0;
        correctTotal = 0;
        wrongTotal = 0;
        wrongQuestions = [];

        quizSetup.hidden = true;
        quizResult.hidden = true;
        quizArea.hidden = false;

        updateScore();
        showQuestion();

    } catch (error) {
        setupMessage.textContent =
            `載入失敗：${error.message}`;
    } finally {
        startQuizButton.disabled = false;
    }
}

// 顯示目前題目
function showQuestion() {
    if (currentIndex >= quizQuestions.length) {
        finishQuiz();
        return;
    }

    currentQuestion = quizQuestions[currentIndex];
    isAnswered = false;

    questionNumber.textContent =
        `第 ${currentIndex + 1} 題`;

    questionTotal.textContent =
        `共 ${quizQuestions.length} 題`;

    answerReveal.hidden = true;
    romajiFeedback.textContent = "";
    romajiInput.value = "";
    nextRomajiButton.hidden = true;
    checkRomajiButton.disabled = false;

    if (questionType.value === "handwriting") {
        showHandwritingQuestion();
    } else {
        showRomajiQuestion();
    }
}

// 題型一：看羅馬拼音，手寫假名
function showHandwritingQuestion() {
    questionInstruction.textContent =
        "請根據羅馬拼音，手寫出正確的日文假名";

    questionPrompt.textContent =
        currentQuestion.romaji;

    handwritingAnswerArea.hidden = false;
    romajiAnswerArea.hidden = true;

    resizeCanvas();
    clearCanvas();
}

// 題型二：看假名，輸入羅馬拼音
function showRomajiQuestion() {
    questionInstruction.textContent =
        "請輸入這個假名的羅馬拼音";

    questionPrompt.textContent =
        currentQuestion.character;

    handwritingAnswerArea.hidden = true;
    romajiAnswerArea.hidden = false;

    romajiInput.focus();
}

// 更新分數
function updateScore() {
    correctCount.textContent = correctTotal;
    wrongCount.textContent = wrongTotal;
}

// 手寫答案：顯示正確答案
function revealAnswer() {
    if (isAnswered) return;

    correctAnswer.textContent =
        currentQuestion.character;

    answerReveal.hidden = false;
}

// 手寫答案：自行判斷
function markHandwritingAnswer(isCorrect) {
    if (isAnswered) return;

    isAnswered = true;

    if (isCorrect) {
        correctTotal++;
    } else {
        wrongTotal++;

        wrongQuestions.push({
            character: currentQuestion.character,
            romaji: currentQuestion.romaji
        });
    }

    updateScore();

    setTimeout(() => {
        currentIndex++;
        showQuestion();
    }, 400);
}

// 羅馬拼音：自動判斷
function checkRomajiAnswer() {
    if (isAnswered) return;

    const userAnswer = romajiInput.value
        .trim()
        .toLowerCase();

    if (!userAnswer) {
        romajiFeedback.textContent = "請先輸入答案。";
        romajiFeedback.className = "quiz-feedback incorrect";
        return;
    }

    isAnswered = true;

    const correct = currentQuestion.romaji
        .trim()
        .toLowerCase();

    if (userAnswer === correct) {
        correctTotal++;

        romajiFeedback.textContent = "✓ 正確！答得很好！";
        romajiFeedback.className = "quiz-feedback correct";
    } else {
        wrongTotal++;

        wrongQuestions.push({
            character: currentQuestion.character,
            romaji: currentQuestion.romaji
        });

        romajiFeedback.textContent =
            `✗ 答錯了，正確答案是 ${correct}`;

        romajiFeedback.className = "quiz-feedback incorrect";
    }

    updateScore();

    checkRomajiButton.disabled = true;
    nextRomajiButton.hidden = false;
}

// 下一題
function nextQuestion() {
    currentIndex++;
    showQuestion();
}

// 測驗結束
function finishQuiz() {
    quizArea.hidden = true;
    quizResult.hidden = false;

    const total = quizQuestions.length;
    const rate = total > 0
        ? Math.round(correctTotal / total * 100)
        : 0;

    document.getElementById("resultTotal").textContent = total;
    document.getElementById("resultCorrect").textContent = correctTotal;
    document.getElementById("resultWrong").textContent = wrongTotal;
    document.getElementById("resultRate").textContent = `${rate}%`;

    const list = document.getElementById("wrongQuestionList");

    if (wrongQuestions.length === 0) {
        list.innerHTML = "<p>太棒了！這次沒有錯題！🎉</p>";
    } else {
        list.innerHTML = `
            <h3>錯題紀錄</h3>
            <div class="wrong-question-items">
                ${wrongQuestions.map(item => `
                    <div class="wrong-question-item">
                        <strong>${item.character}</strong>
                        <span>${item.romaji}</span>
                    </div>
                `).join("")}
            </div>
        `;
    }
}

// 返回設定
function backToSetup() {
    quizArea.hidden = true;
    quizResult.hidden = true;
    quizSetup.hidden = false;
    setupMessage.textContent = "";
}

// Canvas 設定
function resizeCanvas() {
    const rect = quizCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvasWidth = rect.width;
    canvasHeight = rect.height;

    quizCanvas.width = rect.width * dpr;
    quizCanvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#333333";
}

// 清除畫布
function clearCanvas() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
}

// 取得滑鼠或觸控位置
function getCanvasPosition(event) {
    const rect = quizCanvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

// 開始書寫
quizCanvas.addEventListener("pointerdown", event => {
    if (isAnswered) return;

    canvasDrawing = true;
    quizCanvas.setPointerCapture(event.pointerId);

    const pos = getCanvasPosition(event);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
});

// 書寫中
quizCanvas.addEventListener("pointermove", event => {
    if (!canvasDrawing || isAnswered) return;

    const pos = getCanvasPosition(event);

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
});

// 結束書寫
function stopCanvasDrawing() {
    canvasDrawing = false;
    ctx.closePath();
}

quizCanvas.addEventListener("pointerup", stopCanvasDrawing);
quizCanvas.addEventListener("pointercancel", stopCanvasDrawing);
quizCanvas.addEventListener("lostpointercapture", stopCanvasDrawing);

// 事件綁定
startQuizButton.addEventListener("click", startQuiz);

clearCanvasButton.addEventListener("click", clearCanvas);
showAnswerButton.addEventListener("click", revealAnswer);

markCorrectButton.addEventListener("click", () => {
    markHandwritingAnswer(true);
});

markWrongButton.addEventListener("click", () => {
    markHandwritingAnswer(false);
});

checkRomajiButton.addEventListener("click", checkRomajiAnswer);
nextRomajiButton.addEventListener("click", nextQuestion);

romajiInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        if (isAnswered) {
            nextQuestion();
        } else {
            checkRomajiAnswer();
        }
    }
});

quitQuizButton.addEventListener("click", () => {
    if (confirm("確定要結束這次測驗嗎？目前進度將不會保留。")) {
        backToSetup();
    }
});

retryQuizButton.addEventListener("click", startQuiz);
backSetupButton.addEventListener("click", backToSetup);
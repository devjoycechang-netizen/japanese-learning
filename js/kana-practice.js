let kanaData = [];
let currentQuestion = null;
let currentPracticeCategory = "hiragana";
let totalQuestions = 0;
let correctQuestions = 0;
let wrongQuestions = 0;
let questionLimit = 10;
let isQuizFinished = false;

// 載入五十音資料
async function loadPracticeData() {

    try {

        let file;

        if (currentPracticeCategory === "hiragana") {
            file = "data/kana.json";
        } else if (currentPracticeCategory === "katakana") {
            file = "data/katakana.json";
        } else if (currentPracticeCategory === "dakuten") {
            file = "data/dakuten.json";
        } else if (currentPracticeCategory === "youon") {
            file = "data/youon.json";
        }

        const response = await fetch(file);

        if (!response.ok) {
            throw new Error("無法讀取五十音資料");
        }

        kanaData = await response.json();

        nextQuestion();

    } catch (error) {
        console.error(error);
    }
}

// 隨機出題
// 下一題
function nextQuestion() {

    if (isQuizFinished) {
        return;
    }

    if (totalQuestions >= questionLimit) {
        finishQuiz();
        return;
    }

    document.getElementById("practiceResult").textContent = "";

    currentQuestion =
        kanaData[Math.floor(Math.random() * kanaData.length)];

    document.getElementById("questionKana").textContent =
        currentQuestion.character;

    createAnswerOptions();
}

// 建立答案選項
function createAnswerOptions() {

    const container = document.getElementById("answerOptions");

    container.innerHTML = "";

    let options = [currentQuestion];

    while (options.length < 4) {

        const random =
            kanaData[Math.floor(Math.random() * kanaData.length)];

        if (!options.some(item => item.romaji === random.romaji)) {
            options.push(random);
        }
    }

    // 打亂答案順序
    options.sort(() => Math.random() - 0.5);

    options.forEach(item => {

        const button = document.createElement("button");

        button.textContent = item.romaji;

        button.addEventListener("click", () => {
            checkAnswer(item);
        });

        container.appendChild(button);
    });
}

// 判斷答案
function checkAnswer(answer) {

    totalQuestions++;

    if (answer.character === currentQuestion.character) {
        correctQuestions++;
    } else {
        wrongQuestions++;
    }

    updatePracticeStats();

    const result = document.getElementById("practiceResult");
    const buttons = document.querySelectorAll("#answerOptions button");

    // 答題後鎖定所有答案
    buttons.forEach(button => {
        button.disabled = true;
    });

    if (answer.character === currentQuestion.character) {

        result.textContent = "🎉 答對了！";
        result.className = "practice-result correct";

        buttons.forEach(button => {
            if (button.textContent === currentQuestion.romaji) {
                button.classList.add("answer-correct");
            }
        });

    } else {

        result.textContent =
            `❌ 答錯了！正確答案是 ${currentQuestion.romaji}`;

        result.className = "practice-result wrong";

        buttons.forEach(button => {

            if (button.textContent === answer.romaji) {
                button.classList.add("answer-wrong");
            }

            if (button.textContent === currentQuestion.romaji) {
                button.classList.add("answer-correct");
            }

        });
    }
}

// 切換練習範圍
function switchPracticeCategory(category) {

    currentPracticeCategory = category;

    document
        .querySelectorAll(".practice-category button")
        .forEach(button => {
            button.classList.remove("practice-category-active");
        });

    const selectedButton = document.querySelector(
        `.practice-category button[onclick="switchPracticeCategory('${category}')"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("practice-category-active");
    }

    loadPracticeData();
}

function updatePracticeStats() {

    document.getElementById("totalQuestions").textContent =
        totalQuestions;

    document.getElementById("correctQuestions").textContent =
        correctQuestions;

    document.getElementById("wrongQuestions").textContent =
        wrongQuestions;

    const accuracy = totalQuestions === 0
        ? 0
        : Math.round((correctQuestions / totalQuestions) * 100);

    document.getElementById("accuracy").textContent =
        accuracy + "%";
}

// 更改測驗題數
function changeQuestionLimit() {
    questionLimit = Number(
        document.getElementById("questionLimit").value
    );

    totalQuestions = 0;
    correctQuestions = 0;
    wrongQuestions = 0;
    isQuizFinished = false;

    updatePracticeStats();
    nextQuestion();
}

// 完成測驗
function finishQuiz() {

    isQuizFinished = true;

    const accuracy = totalQuestions === 0
        ? 0
        : Math.round((correctQuestions / totalQuestions) * 100);

    document.getElementById("questionKana").textContent = "🎉";

    document.getElementById("answerOptions").innerHTML = "";

    document.getElementById("practiceResult").innerHTML = `
        <div class="quiz-finish">
            <h2>測驗完成！</h2>
            <p>本次測驗：${questionLimit} 題</p>
            <p>答對：${correctQuestions} 題</p>
            <p>答錯：${wrongQuestions} 題</p>
            <p>正確率：${accuracy}%</p>
            <button onclick="restartQuiz()">重新測驗</button>
        </div>
    `;

    document.getElementById("practiceResult").className = "practice-result";
}

// 重新開始測驗
function restartQuiz() {

    totalQuestions = 0;
    correctQuestions = 0;
    wrongQuestions = 0;
    isQuizFinished = false;

    updatePracticeStats();
    nextQuestion();
}

loadPracticeData();
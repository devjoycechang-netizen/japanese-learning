
let grammarQuestions = [];
let quizQuestions = [];
let currentQuestionIndex = 0;
let correctAnswers = 0;
let answered = false;
let quizFinished = false;

// 載入文法資料
async function loadGrammarQuestions() {
    try {
        const response = await fetch("data/grammar.json");

        if (!response.ok) {
            throw new Error("無法載入文法資料");
        }

        grammarQuestions = await response.json();

    } catch (error) {
        document.getElementById("grammarQuizContainer").innerHTML =
            "<p>文法資料載入失敗，請重新整理頁面。</p>";

        console.error(error);
    }
}

// 隨機排序
function shuffleArray(array) {
    return [...array].sort(() => Math.random() - 0.5);
}

// 開始測驗
function startGrammarQuiz(questionCount) {

    if (grammarQuestions.length < questionCount) {
        alert("文法資料不足，無法開始測驗！");
        return;
    }

    quizQuestions = shuffleArray(grammarQuestions).slice(0, questionCount);

    currentQuestionIndex = 0;
    correctAnswers = 0;
    answered = false;
    quizFinished = false;

    displayGrammarQuestion();
}

// 顯示題目
function displayGrammarQuestion() {

    if (currentQuestionIndex >= quizQuestions.length) {
        displayGrammarResult();
        return;
    }

    answered = false;

    const question = quizQuestions[currentQuestionIndex];

    // 正確答案
    const correctAnswer = question.title;

    // 隨機取得其他三個選項
    const otherAnswers = shuffleArray(
        grammarQuestions.filter(item => item.title !== correctAnswer)
    ).slice(0, 3).map(item => item.title);

    // 混合選項
    const options = shuffleArray([
        correctAnswer,
        ...otherAnswers
    ]);

    const container = document.getElementById("grammarQuizContainer");

    container.innerHTML = `
        <div class="grammar-quiz-card">

            <div class="grammar-quiz-progress">
                第 ${currentQuestionIndex + 1} 題 /
                共 ${quizQuestions.length} 題
            </div>

            <div class="grammar-quiz-progress-bar">
                <div style="width: ${
                    (currentQuestionIndex / quizQuestions.length) * 100
                }%"></div>
            </div>

            <h2>請選出符合下列意思的文法</h2>

            <div class="grammar-quiz-question">
                ${question.meaning}
            </div>

            <div class="grammar-quiz-options">

                ${options.map((option, index) => `
                    <button
                        class="grammar-quiz-option"
                        onclick="checkGrammarAnswer(this, '${escapeHTML(option)}')">
                        ${index + 1}. ${option}
                    </button>
                `).join("")}

            </div>

            <div id="grammarQuizFeedback"></div>

        </div>
    `;
}

// 避免選項文字影響 HTML
function escapeHTML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// 判斷答案
function checkGrammarAnswer(button, selectedAnswer) {

    if (answered) return;

    answered = true;

    const question = quizQuestions[currentQuestionIndex];

    const correctAnswer = question.title;

    const buttons = document.querySelectorAll(".grammar-quiz-option");

    buttons.forEach(option => {
        option.disabled = true;

        const optionText = option.textContent
            .replace(/^\d+\.\s*/, "")
            .trim();

        if (optionText === correctAnswer) {
            option.classList.add("correct");
        }
    });

    const feedback = document.getElementById("grammarQuizFeedback");

    if (selectedAnswer === correctAnswer) {

        correctAnswers++;

        feedback.innerHTML = `
            <div class="grammar-quiz-correct">
                <h3>🎉 答對了！</h3>
                <p>正確答案：${escapeHTML(correctAnswer)}</p>
            </div>
        `;

    } else {

        button.classList.add("wrong");

        feedback.innerHTML = `
            <div class="grammar-quiz-wrong">
                <h3>再加油！</h3>
                <p>正確答案：${escapeHTML(correctAnswer)}</p>
            </div>
        `;
    }

    feedback.innerHTML += `
        <div class="grammar-quiz-explanation">

            <p>${escapeHTML(question.explanation)}</p>

            <p><strong>使用方式：</strong>
                ${escapeHTML(question.usage || "")}
            </p>

            <div class="grammar-quiz-example">
                <p>${escapeHTML(question.example)}</p>
                <p class="grammar-example-reading">
                    ${escapeHTML(question.reading || "")}
                </p>
                <small>${escapeHTML(question.translation)}</small>

                <button onclick="speakQuizGrammar('${escapeHTML(question.example)}')">
                    🔊 播放發音
                </button>
            </div>

        </div>

        <button class="grammar-quiz-next"
            onclick="nextGrammarQuestion()">
            ${currentQuestionIndex === quizQuestions.length - 1
                ? "查看測驗結果"
                : "下一題"}
        </button>
    `;
}

// 下一題
function nextGrammarQuestion() {

    currentQuestionIndex++;

    displayGrammarQuestion();
}

// 播放日文
function speakQuizGrammar(sentence) {

    const speech = new SpeechSynthesisUtterance(sentence);

    speech.lang = "ja-JP";
    speech.rate = 0.8;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

// 測驗結果
function displayGrammarResult() {

    quizFinished = true;

    const total = quizQuestions.length;
    const wrongAnswers = total - correctAnswers;
    const percentage = Math.round(correctAnswers / total * 100);

    document.getElementById("grammarQuizContainer").innerHTML = `

        <div class="grammar-quiz-result">

            <h2>🎉 測驗完成！</h2>

            <div class="grammar-result-score">
                ${percentage} 分
            </div>

            <p>總題數：${total} 題</p>

            <p class="grammar-result-correct">
                答對：${correctAnswers} 題
            </p>

            <p class="grammar-result-wrong">
                答錯：${wrongAnswers} 題
            </p>

            <p>
                ${
                    percentage === 100
                    ? "太厲害了！全部答對！"
                    : percentage >= 80
                    ? "表現很好，繼續保持！"
                    : percentage >= 60
                    ? "不錯喔，再多練習幾次！"
                    : "再複習一下文法內容吧！"
                }
            </p>

            <button onclick="startGrammarQuiz(${total})">
                🔄 再測驗一次
            </button>

        </div>
    `;
}

// 頁面載入
loadGrammarQuestions();

/**
 * Trivia Quiz Game Activity
 */
const TriviaGame = {
    questions: [
        { q: "Who was the 16th President of the United States?", options: ["George Washington", "Abraham Lincoln", "Thomas Jefferson", "Ulysses Grant"], answer: 1 },
        { q: "Which battle is considered the turning point of the Civil War?", options: ["Battle of Bull Run", "Battle of Antietam", "Battle of Gettysburg", "Battle of Shiloh"], answer: 2 },
        { q: "What year did the Civil War begin?", options: ["1859", "1861", "1863", "1865"], answer: 1 },
        { q: "Which general led the Confederate Army?", options: ["Ulysses Grant", "William Sherman", "Robert E. Lee", "Stonewall Jackson"], answer: 2 },
        { q: "What document freed the slaves?", options: ["Constitution", "Emancipation Proclamation", "Declaration of Independence", "Bill of Rights"], answer: 1 }
    ],
    currentQuestion: 0,
    correctAnswers: 0,
    streak: 0,
    maxStreak: 0,
    timer: 20,
    timerInterval: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="triviaTimer">⏱️ 20s</div>
                    <div class="score-display-inline">❓ Question <span id="triviaCurrent">1</span>/<span id="triviaTotal">${this.questions.length}</span></div>
                </div>
                <div id="triviaContent"></div>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="TriviaGame.reset()">🔄 Restart</button>
                </div>
            </div>
        `;
    },

    init() {
        this.currentQuestion = 0;
        this.correctAnswers = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.renderQuestion();
    },

    renderQuestion() {
        const content = document.getElementById('triviaContent');
        if (!content || !this.questions[this.currentQuestion]) {
            this.endGame();
            return;
        }

        const q = this.questions[this.currentQuestion];
        this.timer = 20;

        content.innerHTML = `
            <div class="trivia-question">${q.q}</div>
            <div class="trivia-options">
                ${q.options.map((opt, i) => `
                    <div class="trivia-option" onclick="TriviaGame.selectAnswer(${i})">${opt}</div>
                `).join('')}
            </div>
            <div id="triviaFeedback"></div>
        `;

        document.getElementById('triviaCurrent').textContent = this.currentQuestion + 1;
        this.startTimer();
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('triviaTimer');
            if (timerEl) {
                timerEl.textContent = `⏱️ ${this.timer}s`;
                if (this.timer <= 5) timerEl.classList.add('timer-warning');
            }
            if (this.timer <= 0) this.selectAnswer(-1);
        }, 1000);
    },

    selectAnswer(index) {
        clearInterval(this.timerInterval);
        const q = this.questions[this.currentQuestion];
        const feedback = document.getElementById('triviaFeedback');
        const options = document.querySelectorAll('.trivia-option');

        // Show correct/incorrect
        options.forEach((opt, i) => {
            opt.classList.add(i === q.answer ? 'correct' : '');
            if (i !== q.answer && i === index) opt.classList.add('incorrect');
        });

        if (index === q.answer) {
            this.correctAnswers++;
            this.streak++;
            if (this.streak > this.maxStreak) this.maxStreak = this.streak;
            if (feedback) {
                feedback.className = 'trivia-feedback correct';
                feedback.textContent = '✅ Correct! ' + (this.streak >= 2 ? `${this.streak} streak! 🔥` : '');
            }
        } else {
            this.streak = 0;
            if (feedback) {
                feedback.className = 'trivia-feedback incorrect';
                feedback.textContent = `❌ Incorrect! The answer was: ${q.options[q.answer]}`;
            }
        }

        setTimeout(() => {
            this.currentQuestion++;
            this.renderQuestion();
        }, 1500);
    },

    endGame() {
        clearInterval(this.timerInterval);
        const result = ScoreManager.calculateTriviaScore(
            this.correctAnswers,
            this.questions.length,
            this.maxStreak,
            15
        );

        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">${this.correctAnswers >= 4 ? '🏆' : '📚'}</div>
                <h2 class="end-game-title">Quiz Complete!</h2>
                <p style="margin-bottom: 1rem;">${this.correctAnswers}/${this.questions.length} correct | Best streak: ${this.maxStreak} 🔥</p>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${this.correctAnswers}</span>
                        <span class="end-stat-label">Correct</span>
                    </div>
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('trivia', ${JSON.stringify({ score: result, correctAnswers: this.correctAnswers, totalQuestions: this.questions.length, streak: this.maxStreak, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

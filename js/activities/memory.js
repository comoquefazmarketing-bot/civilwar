/**
 * Memory Game Activity
 */
const MemoryGame = {
    cards: ['🎖️', '⚔️', '🚩', '📜', '🎯', '🏆'],
    gameCards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    timer: 120,
    timerInterval: null,
    startTime: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="memoryTimer">⏱️ 120s</div>
                    <div class="score-display-inline">🃏 Moves: <span id="memoryMoves">0</span></div>
                </div>
                <div class="grid-container memory-grid" id="memoryGrid"></div>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="MemoryGame.reset()">🔄 Restart</button>
                </div>
            </div>
        `;
    },

    init() {
        this.gameCards = [...this.cards, ...this.cards].sort(() => Math.random() - 0.5);
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.timer = 120;
        this.startTime = Date.now();
        this.renderGrid();
        this.startTimer();
    },

    renderGrid() {
        const container = document.getElementById('memoryGrid');
        if (!container) return;

        container.innerHTML = this.gameCards.map((card, index) => `
            <div class="memory-card" data-index="${index}" onclick="MemoryGame.flipCard(${index})">
                <div class="memory-card-inner">
                    <div class="memory-card-front">?</div>
                    <div class="memory-card-back">${card}</div>
                </div>
            </div>
        `).join('');
    },

    flipCard(index) {
        if (this.flippedCards.length >= 2 || this.flippedCards.includes(index)) return;

        const card = document.querySelector(`.memory-card[data-index="${index}"]`);
        if (card && !card.classList.contains('flipped')) {
            card.classList.add('flipped');
            this.flippedCards.push(index);

            if (this.flippedCards.length === 2) {
                this.moves++;
                document.getElementById('memoryMoves').textContent = this.moves;
                this.checkMatch();
            }
        }
    },

    checkMatch() {
        const [first, second] = this.flippedCards;
        const firstCard = this.gameCards[first];
        const secondCard = this.gameCards[second];

        if (firstCard === secondCard) {
            // Match found
            setTimeout(() => {
                document.querySelector(`.memory-card[data-index="${first}"]`).classList.add('matched');
                document.querySelector(`.memory-card[data-index="${second}"]`).classList.add('matched');
                this.matchedPairs++;
                this.flippedCards = [];

                if (this.matchedPairs === this.cards.length) {
                    this.endGame();
                }
            }, 300);
        } else {
            // No match
            setTimeout(() => {
                document.querySelector(`.memory-card[data-index="${first}"]`).classList.remove('flipped');
                document.querySelector(`.memory-card[data-index="${second}"]`).classList.remove('flipped');
                this.flippedCards = [];
            }, 1000);
        }
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('memoryTimer');
            if (timerEl) timerEl.textContent = `⏱️ ${this.timer}s`;
            if (this.timer <= 0) this.endGame();
        }, 1000);
    },

    endGame() {
        clearInterval(this.timerInterval);
        const timeUsed = Math.floor((Date.now() - this.startTime) / 1000);
        const result = ScoreManager.calculateMemoryScore(this.moves, timeUsed, this.cards.length);

        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">🎉</div>
                <h2 class="end-game-title">Memory Master!</h2>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${this.moves}</span>
                        <span class="end-stat-label">Moves</span>
                    </div>
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('memory', ${JSON.stringify({ score: result, moves: this.moves, time: timeUsed, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

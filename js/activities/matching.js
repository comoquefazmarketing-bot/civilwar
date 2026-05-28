/**
 * Matching Game Activity
 */
const MatchingGame = {
    pairs: [
        { id: 1, item: '🎖️ Abraham Lincoln', match: '16th President' },
        { id: 2, item: '⚔️ Ulysses Grant', match: 'Union General' },
        { id: 3, item: '🚩 Robert E. Lee', match: 'Confederate General' },
        { id: 4, item: '📜 Emancipation', match: 'Freed the slaves' },
        { id: 5, item: '🏛️ Gettysburg', match: 'Turning point battle' }
    ],
    leftItems: [],
    rightItems: [],
    selectedLeft: null,
    selectedRight: null,
    matchedCount: 0,
    errors: 0,
    timer: 90,
    timerInterval: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="matchingTimer">⏱️ 90s</div>
                    <div class="score-display-inline">❌ Errors: <span id="matchingErrors">0</span></div>
                </div>
                <div class="matching-container" id="matchingContainer"></div>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="MatchingGame.reset()">🔄 Restart</button>
                </div>
            </div>
        `;
    },

    init() {
        this.leftItems = [...this.pairs].sort(() => Math.random() - 0.5);
        this.rightItems = [...this.pairs].sort(() => Math.random() - 0.5);
        this.selectedLeft = null;
        this.selectedRight = null;
        this.matchedCount = 0;
        this.errors = 0;
        this.timer = 90;
        
        this.renderGrid();
        this.startTimer();
    },

    renderGrid() {
        const container = document.getElementById('matchingContainer');
        if (!container) return;

        container.innerHTML = `
            <div class="matching-column">
                ${this.leftItems.map((item, i) => `
                    <div class="matching-item" data-side="left" data-id="${item.id}" data-index="${i}" onclick="MatchingGame.selectItem('left', ${i})">
                        ${item.item}
                    </div>
                `).join('')}
            </div>
            <div class="matching-column">
                ${this.rightItems.map((item, i) => `
                    <div class="matching-item" data-side="right" data-id="${item.id}" data-index="${i}" onclick="MatchingGame.selectItem('right', ${i})">
                        ${item.match}
                    </div>
                `).join('')}
            </div>
        `;
    },

    selectItem(side, index) {
        if (side === 'left') {
            // Clear previous left selection
            if (this.selectedLeft !== null) {
                document.querySelector(`.matching-item[data-side="left"][data-index="${this.selectedLeft}"]`)?.classList.remove('selected');
            }
            this.selectedLeft = index;
            document.querySelector(`.matching-item[data-side="left"][data-index="${index}"]`).classList.add('selected');
        } else {
            // Clear previous right selection
            if (this.selectedRight !== null) {
                document.querySelector(`.matching-item[data-side="right"][data-index="${this.selectedRight}"]`)?.classList.remove('selected');
            }
            this.selectedRight = index;
            document.querySelector(`.matching-item[data-side="right"][data-index="${index}"]`).classList.add('selected');
        }

        // Check for match
        if (this.selectedLeft !== null && this.selectedRight !== null) {
            this.checkMatch();
        }
    },

    checkMatch() {
        const leftItem = this.leftItems[this.selectedLeft];
        const rightItem = this.rightItems[this.selectedRight];

        if (leftItem.id === rightItem.id) {
            // Match found
            document.querySelector(`.matching-item[data-side="left"][data-index="${this.selectedLeft}"]`).classList.add('matched');
            document.querySelector(`.matching-item[data-side="right"][data-index="${this.selectedRight}"]`).classList.add('matched');
            this.matchedCount++;
            
            if (this.matchedCount === this.pairs.length) {
                setTimeout(() => this.endGame(), 500);
            }
        } else {
            // No match
            this.errors++;
            document.getElementById('matchingErrors').textContent = this.errors;
            
            setTimeout(() => {
                document.querySelector(`.matching-item[data-side="left"][data-index="${this.selectedLeft}"]`)?.classList.remove('selected');
                document.querySelector(`.matching-item[data-side="right"][data-index="${this.selectedRight}"]`)?.classList.remove('selected');
            }, 500);
        }

        this.selectedLeft = null;
        this.selectedRight = null;
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('matchingTimer');
            if (timerEl) timerEl.textContent = `⏱️ ${this.timer}s`;
            if (this.timer <= 0) this.endGame();
        }, 1000);
    },

    endGame() {
        clearInterval(this.timerInterval);
        const result = ScoreManager.calculateMatchingScore(this.errors, 90 - this.timer, this.pairs.length);

        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">${this.matchedCount === this.pairs.length ? '🎉' : '⏰'}</div>
                <h2 class="end-game-title">${this.matchedCount}/${this.pairs.length} Matched!</h2>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${this.errors}</span>
                        <span class="end-stat-label">Errors</span>
                    </div>
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('matching', ${JSON.stringify({ score: result, errors: this.errors, time: 90 - this.timer, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

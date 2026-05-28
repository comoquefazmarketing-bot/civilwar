/**
 * Word Scramble Game Activity
 */
const WordScrambleGame = {
    words: [
        { word: 'LINCOLN', hint: '16th President of the United States' },
        { word: 'GRANT', hint: 'Union General who became President' },
        { word: 'GETTYSBURG', hint: 'Famous battle in Pennsylvania' },
        { word: 'EMANCIPATION', hint: 'Proclamation that freed slaves' },
        { word: 'APPOMATTOX', hint: 'Where Lee surrendered' }
    ],
    currentWordIndex: 0,
    scrambledWord: '',
    hintsUsed: 0,
    timer: 90,
    timerInterval: null,
    startTime: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="scrambleTimer">⏱️ 90s</div>
                    <div class="score-display-inline">💭 Unscramble the words!</div>
                </div>
                <div class="scramble-container">
                    <p style="color: #4a5568; margin-bottom: 0.5rem;">Hint: <span id="scrambleHint">${this.words[this.currentWordIndex]?.hint || ''}</span></p>
                    <div class="scrambled-word" id="scrambledWord"></div>
                    <input type="text" class="scramble-input" id="scrambleInput" placeholder="Type your answer..." maxlength="20">
                    <div class="letter-tiles" id="letterTiles"></div>
                    <div class="game-controls">
                        <button class="btn-primary hint-btn" onclick="WordScrambleGame.useHint()">💡 Hint (-20 pts)</button>
                        <button class="btn-secondary" onclick="WordScrambleGame.checkAnswer()">✅ Check</button>
                        <button class="btn-secondary" onclick="WordScrambleGame.reset()">🔄 Restart</button>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        this.currentWordIndex = 0;
        this.hintsUsed = 0;
        this.timer = 90;
        this.startTime = Date.now();
        this.scrambleWord();
        this.renderScrambled();
        this.startTimer();
        this.bindEvents();
    },

    scrambleWord() {
        const word = this.words[this.currentWordIndex].word;
        const letters = word.split('').sort(() => Math.random() - 0.5);
        this.scrambledWord = letters.join(' ');
    },

    renderScrambled() {
        const container = document.getElementById('scrambledWord');
        const tilesContainer = document.getElementById('letterTiles');
        
        if (container) {
            container.textContent = this.scrambledWord;
        }

        if (tilesContainer) {
            tilesContainer.innerHTML = this.words[this.currentWordIndex].word.split('').map((letter, i) => `
                <div class="letter-tile" data-letter="${letter}" onclick="WordScrambleGame.addLetter('${letter}', this)">${letter}</div>
            `).join('');
        }
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('scrambleTimer');
            if (timerEl) timerEl.textContent = `⏱️ ${this.timer}s`;

            if (this.timer <= 0) this.endGame();
        }, 1000);
    },

    bindEvents() {
        const input = document.getElementById('scrambleInput');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.checkAnswer();
            });
        }
    },

    addLetter(letter, tile) {
        const input = document.getElementById('scrambleInput');
        if (input && !tile.classList.contains('used')) {
            input.value += letter;
            tile.classList.add('used');
        }
    },

    useHint() {
        this.hintsUsed++;
        const word = this.words[this.currentWordIndex].word;
        const input = document.getElementById('scrambleInput');
        
        if (input && word) {
            // Reveal first letter not yet guessed
            for (let i = 0; i < word.length; i++) {
                if (input.value.length <= i) {
                    input.value += word[i];
                    break;
                }
            }
        }
    },

    checkAnswer() {
        const input = document.getElementById('scrambleInput');
        const word = this.words[this.currentWordIndex].word;
        
        if (input && input.value.toUpperCase() === word) {
            this.currentWordIndex++;
            
            if (this.currentWordIndex >= this.words.length) {
                this.endGame();
            } else {
                input.value = '';
                document.querySelectorAll('.letter-tile').forEach(t => t.classList.remove('used'));
                this.scrambleWord();
                this.renderScrambled();
                
                // Update hint
                const hintEl = document.getElementById('scrambleHint');
                if (hintEl) hintEl.textContent = this.words[this.currentWordIndex].hint;
            }
        } else if (input) {
            AnimationManager.shakeElement(input);
            input.value = '';
        }
    },

    endGame() {
        clearInterval(this.timerInterval);
        
        const timeUsed = Math.floor((Date.now() - this.startTime) / 1000);
        const result = ScoreManager.calculateWordScrambleScore(
            this.currentWordIndex * 100,
            timeUsed,
            this.hintsUsed
        );

        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">🎉</div>
                <h2 class="end-game-title">Words Solved: ${this.currentWordIndex}/${this.words.length}</h2>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${this.hintsUsed}</span>
                        <span class="end-stat-label">Hints Used</span>
                    </div>
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('wordScramble', ${JSON.stringify({ score: result, hintsUsed: this.hintsUsed, time: timeUsed, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

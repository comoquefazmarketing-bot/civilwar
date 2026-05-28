/**
 * Word Search Game Activity
 * Find hidden Civil War related words
 */

const WordSearchGame = {
    gridSize: 10,
    words: ['LINCOLN', 'GRANT', 'LEE', 'BATTLE', 'UNION', 'SLAVE', 'WAR', 'ARMY'],
    grid: [],
    foundWords: [],
    selectedCells: [],
    isSelecting: false,
    timer: 180,
    timerInterval: null,
    startTime: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="wordSearchTimer">⏱️ 180s</div>
                    <div class="score-display-inline">📝 Find ${this.words.length} words</div>
                </div>
                <div class="grid-container word-search-grid" id="wordSearchGrid"></div>
                <div class="word-list" id="wordList"></div>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="WordSearchGame.reset()">🔄 Restart</button>
                </div>
                <div style="text-align: center; margin-top: 1rem; color: #4a5568;">
                    <p>Click and drag to select words. Find all Civil War terms!</p>
                </div>
            </div>
        `;
    },

    init() {
        this.foundWords = [];
        this.selectedCells = [];
        this.isSelecting = false;
        this.timer = 180;
        this.startTime = Date.now();
        
        this.generateGrid();
        this.renderGrid();
        this.renderWordList();
        this.startTimer();
        this.bindEvents();
    },

    generateGrid() {
        // Initialize empty grid
        this.grid = Array(this.gridSize).fill(null).map(() => 
            Array(this.gridSize).fill('')
        );

        // Place words
        for (const word of this.words) {
            this.placeWord(word);
        }

        // Fill empty cells with random letters
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                if (!this.grid[y][x]) {
                    this.grid[y][x] = letters[Math.floor(Math.random() * letters.length)];
                }
            }
        }
    },

    placeWord(word) {
        const directions = [
            [0, 1], [1, 0], [1, 1], [-1, 1],
            [0, -1], [-1, 0], [-1, -1], [1, -1]
        ];

        for (let attempt = 0; attempt < 50; attempt++) {
            const dir = directions[Math.floor(Math.random() * directions.length)];
            const startX = Math.floor(Math.random() * this.gridSize);
            const startY = Math.floor(Math.random() * this.gridSize);

            if (this.canPlace(word, startX, startY, dir)) {
                for (let i = 0; i < word.length; i++) {
                    this.grid[startY + i * dir[1]][startX + i * dir[0]] = word[i];
                }
                return true;
            }
        }
        return false;
    },

    canPlace(word, startX, startY, dir) {
        for (let i = 0; i < word.length; i++) {
            const x = startX + i * dir[0];
            const y = startY + i * dir[1];

            if (x < 0 || x >= this.gridSize || y < 0 || y >= this.gridSize) {
                return false;
            }

            if (this.grid[y][x] && this.grid[y][x] !== word[i]) {
                return false;
            }
        }
        return true;
    },

    renderGrid() {
        const container = document.getElementById('wordSearchGrid');
        if (!container) return;

        container.innerHTML = '';
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const cell = document.createElement('div');
                cell.className = 'word-cell';
                cell.textContent = this.grid[y][x];
                cell.dataset.x = x;
                cell.dataset.y = y;
                container.appendChild(cell);
            }
        }
    },

    renderWordList() {
        const container = document.getElementById('wordList');
        if (!container) return;

        container.innerHTML = this.words.map(word => `
            <div class="word-item ${this.foundWords.includes(word) ? 'found' : ''}" data-word="${word}">
                ${word}
            </div>
        `).join('');
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('wordSearchTimer');
            if (timerEl) {
                timerEl.textContent = `⏱️ ${this.timer}s`;
            }

            if (this.timer <= 0) {
                this.endGame();
            }
        }, 1000);
    },

    bindEvents() {
        const grid = document.getElementById('wordSearchGrid');
        if (!grid) return;

        let isMouseDown = false;

        grid.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('word-cell')) {
                isMouseDown = true;
                this.startSelection(e.target);
            }
        });

        grid.addEventListener('mouseover', (e) => {
            if (isMouseDown && e.target.classList.contains('word-cell')) {
                this.updateSelection(e.target);
            }
        });

        document.addEventListener('mouseup', () => {
            if (isMouseDown) {
                isMouseDown = false;
                this.endSelection();
            }
        });

        // Touch support
        grid.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            const target = document.elementFromPoint(touch.clientX, touch.clientY);
            if (target && target.classList.contains('word-cell')) {
                this.startSelection(target);
            }
        });

        grid.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const target = document.elementFromPoint(touch.clientX, touch.clientY);
            if (target && target.classList.contains('word-cell')) {
                this.updateSelection(target);
            }
        });

        grid.addEventListener('touchend', () => {
            this.endSelection();
        });
    },

    startSelection(cell) {
        this.selectedCells = [{
            x: parseInt(cell.dataset.x),
            y: parseInt(cell.dataset.y)
        }];
        this.updateVisualSelection();
    },

    updateSelection(cell) {
        const x = parseInt(cell.dataset.x);
        const y = parseInt(cell.dataset.y);
        const start = this.selectedCells[0];

        // Check if horizontal, vertical, or diagonal
        if (x === start.x || y === start.y || Math.abs(x - start.x) === Math.abs(y - start.y)) {
            this.selectedCells = [];
            
            const dx = Math.sign(x - start.x);
            const dy = Math.sign(y - start.y);
            
            for (let i = 0; ; i++) {
                const newX = start.x + i * dx;
                const newY = start.y + i * dy;
                
                if ((dx !== 0 && newX === x + dx) || (dy !== 0 && newY === y + dy)) break;
                
                this.selectedCells.push({ x: newX, y: newY });
            }
            
            this.updateVisualSelection();
        }
    },

    updateVisualSelection() {
        document.querySelectorAll('.word-cell').forEach(cell => {
            cell.classList.remove('selected');
        });

        this.selectedCells.forEach(pos => {
            const cell = document.querySelector(`.word-cell[data-x="${pos.x}"][data-y="${pos.y}"]`);
            if (cell) cell.classList.add('selected');
        });
    },

    endSelection() {
        const word = this.selectedCells.map(pos => 
            this.grid[pos.y][pos.x]
        ).join('');

        const reversedWord = word.split('').reverse().join('');

        if (this.words.includes(word) && !this.foundWords.includes(word)) {
            this.foundWords.push(word);
            this.markFound(word);
        } else if (this.words.includes(reversedWord) && !this.foundWords.includes(reversedWord)) {
            this.foundWords.push(reversedWord);
            this.markFound(reversedWord);
        }

        this.selectedCells = [];
        this.updateVisualSelection();

        if (this.foundWords.length === this.words.length) {
            this.endGame();
        }
    },

    markFound(word) {
        // Find positions of the word and mark them
        const directions = [
            [0, 1], [1, 0], [1, 1], [-1, 1],
            [0, -1], [-1, 0], [-1, -1], [1, -1]
        ];

        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                for (const dir of directions) {
                    let found = true;
                    for (let i = 0; i < word.length; i++) {
                        const cell = document.querySelector(`.word-cell[data-x="${x + i * dir[0]}"][data-y="${y + i * dir[1]}"]`);
                        if (!cell || cell.textContent !== word[i]) {
                            found = false;
                            break;
                        }
                    }
                    if (found) {
                        for (let i = 0; i < word.length; i++) {
                            const cell = document.querySelector(`.word-cell[data-x="${x + i * dir[0]}"][data-y="${y + i * dir[1]}"]`);
                            if (cell) cell.classList.add('found');
                        }
                    }
                }
            }
        }

        const wordItem = document.querySelector(`.word-item[data-word="${word}"]`);
        if (wordItem) wordItem.classList.add('found');
    },

    endGame() {
        clearInterval(this.timerInterval);
        
        const timeUsed = Math.floor((Date.now() - this.startTime) / 1000);
        const result = ScoreManager.calculateWordSearchScore(
            this.foundWords.length,
            timeUsed,
            this.words.length
        );

        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">${this.foundWords.length === this.words.length ? '🎉' : '📚'}</div>
                <h2 class="end-game-title">${this.foundWords.length === this.words.length ? 'All Words Found!' : 'Time\'s Up!'}</h2>
                <p style="margin-bottom: 1rem; color: #4a5568;">Found ${this.foundWords.length}/${this.words.length} words</p>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${this.foundWords.length}</span>
                        <span class="end-stat-label">Words Found</span>
                    </div>
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('wordSearch', ${JSON.stringify({ score: result, time: timeUsed, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

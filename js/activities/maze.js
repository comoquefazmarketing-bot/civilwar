/**
 * Maze Game Activity
 * Navigate through a battlefield maze
 */

const MazeGame = {
    canvas: null,
    ctx: null,
    player: { x: 1, y: 1 },
    goal: { x: 0, y: 0 },
    maze: [],
    cellSize: 40,
    timer: 90,
    timerInterval: null,
    usedHint: false,
    startTime: null,

    // Simple maze layout (1 = wall, 0 = path)
    mazeLayout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ],

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="timer-display" id="mazeTimer">⏱️ 90s</div>
                    <div class="score-display-inline">🎯 Find the flag!</div>
                </div>
                <div class="maze-container">
                    <canvas id="mazeCanvas" class="maze-canvas" width="400" height="400"></canvas>
                </div>
                <div class="game-controls">
                    <button class="btn-primary hint-btn" onclick="MazeGame.showHint()">💡 Hint (-10 pts)</button>
                    <button class="btn-secondary" onclick="MazeGame.reset()">🔄 Restart</button>
                </div>
                <div style="text-align: center; margin-top: 1rem; color: #4a5568;">
                    <p>Use arrow keys or WASD to move. Reach the flag! 🚩</p>
                </div>
            </div>
        `;
    },

    init() {
        this.canvas = document.getElementById('mazeCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.player = { x: 1, y: 1 };
        this.goal = { x: 8, y: 8 };
        this.timer = 90;
        this.usedHint = false;
        this.startTime = Date.now();

        this.draw();
        this.startTimer();
        this.bindControls();
    },

    draw() {
        if (!this.ctx) return;

        const cellSize = this.cellSize;

        // Clear canvas
        this.ctx.fillStyle = '#f5f0e8';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw maze
        for (let y = 0; y < this.mazeLayout.length; y++) {
            for (let x = 0; x < this.mazeLayout[y].length; x++) {
                if (this.mazeLayout[y][x] === 1) {
                    // Wall
                    this.ctx.fillStyle = '#1a365d';
                    this.ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                    
                    // Add texture
                    this.ctx.strokeStyle = '#2c5282';
                    this.ctx.strokeRect(x * cellSize, y * cellSize, cellSize, cellSize);
                } else {
                    // Path
                    this.ctx.fillStyle = '#fff8dc';
                    this.ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                }
            }
        }

        // Draw goal (flag)
        this.ctx.font = '24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('🚩', this.goal.x * cellSize + cellSize / 2, this.goal.y * cellSize + cellSize / 2);

        // Draw player (soldier)
        this.ctx.fillText('🎖️', this.player.x * cellSize + cellSize / 2, this.player.y * cellSize + cellSize / 2);
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.timer--;
            const timerEl = document.getElementById('mazeTimer');
            if (timerEl) {
                timerEl.textContent = `⏱️ ${this.timer}s`;
                
                if (this.timer <= 10) {
                    timerEl.classList.add('timer-warning');
                }
            }

            if (this.timer <= 0) {
                this.endGame(false);
            }
        }, 1000);
    },

    bindControls() {
        const handleMove = (dx, dy) => {
            const newX = this.player.x + dx;
            const newY = this.player.y + dy;

            if (this.mazeLayout[newY] && this.mazeLayout[newY][newX] === 0) {
                this.player.x = newX;
                this.player.y = newY;
                this.draw();

                // Check win condition
                if (this.player.x === this.goal.x && this.player.y === this.goal.y) {
                    this.endGame(true);
                }
            }
        };

        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    e.preventDefault();
                    handleMove(0, -1);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    e.preventDefault();
                    handleMove(0, 1);
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    e.preventDefault();
                    handleMove(-1, 0);
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    e.preventDefault();
                    handleMove(1, 0);
                    break;
            }
        });
    },

    showHint() {
        this.usedHint = true;
        
        // Highlight the path briefly
        const path = this.findPath();
        let index = 0;
        
        const highlight = setInterval(() => {
            if (index >= path.length) {
                clearInterval(highlight);
                this.draw();
                return;
            }
            
            const pos = path[index];
            this.ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
            this.ctx.fillRect(pos.x * this.cellSize, pos.y * this.cellSize, this.cellSize, this.cellSize);
            index++;
        }, 100);
    },

    findPath() {
        // Simple BFS pathfinding
        const queue = [[{ x: this.player.x, y: this.player.y }]];
        const visited = new Set();
        visited.add(`${this.player.x},${this.player.y}`);

        while (queue.length > 0) {
            const path = queue.shift();
            const pos = path[path.length - 1];

            if (pos.x === this.goal.x && pos.y === this.goal.y) {
                return path;
            }

            const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            for (const [dx, dy] of directions) {
                const newX = pos.x + dx;
                const newY = pos.y + dy;
                const key = `${newX},${newY}`;

                if (this.mazeLayout[newY] && 
                    this.mazeLayout[newY][newX] === 0 && 
                    !visited.has(key)) {
                    visited.add(key);
                    queue.push([...path, { x: newX, y: newY }]);
                }
            }
        }

        return [];
    },

    endGame(won) {
        clearInterval(this.timerInterval);
        
        const timeUsed = Math.floor((Date.now() - this.startTime) / 1000);
        const result = ScoreManager.calculateMazeScore(timeUsed, this.usedHint);

        if (won) {
            // Show success screen
            const content = document.getElementById('activityContent');
            content.innerHTML = `
                <div class="end-game-screen">
                    <div class="end-game-icon">🎉</div>
                    <h2 class="end-game-title">Mission Complete!</h2>
                    <div class="end-game-stars">${'⭐'.repeat(result.stars)}</div>
                    <div class="end-game-stats">
                        <div class="end-stat">
                            <span class="end-stat-value">${result.time}s</span>
                            <span class="end-stat-label">Time</span>
                        </div>
                        <div class="end-stat">
                            <span class="end-stat-value">${result.score}</span>
                            <span class="end-stat-label">Points</span>
                        </div>
                    </div>
                    <button class="btn-primary" onclick="GameLogic.completeActivity('maze', ${JSON.stringify(result).replace(/"/g, '&quot;')})">
                        ✅ Claim Rewards
                    </button>
                </div>
            `;
        }
    },

    reset() {
        this.init();
    }
};

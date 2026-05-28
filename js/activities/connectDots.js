/**
 * Connect the Dots Game Activity
 */
const ConnectDotsGame = {
    dots: [],
    connectedDots: [],
    canvas: null,
    ctx: null,

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="score-display-inline">✏️ Connect dots 1-${27}</div>
                </div>
                <canvas id="connectDotsCanvas" width="600" height="400" class="connect-dots-canvas"></canvas>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="ConnectDotsGame.reset()">🔄 Restart</button>
                </div>
            </div>
        `;
    },

    init() {
        this.canvas = document.getElementById('connectDotsCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.connectedDots = [];
        
        // Create star pattern dots (27 dots for a star shape outline)
        this.dots = this.generateStarDots();
        this.draw();
        this.bindEvents();
    },

    generateStarDots() {
        const dots = [];
        const cx = 300, cy = 200, outerR = 150, innerR = 70;
        
        for (let i = 0; i < 27; i++) {
            const angle = (i * 2 * Math.PI / 27) - Math.PI / 2;
            const r = i % 2 === 0 ? outerR : innerR;
            dots.push({
                x: cx + r * Math.cos(angle),
                y: cy + r * Math.sin(angle),
                num: i + 1
            });
        }
        return dots;
    },

    draw() {
        if (!this.ctx) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections
        if (this.connectedDots.length > 1) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.dots[this.connectedDots[0]].x, this.dots[this.connectedDots[0]].y);
            for (let i = 1; i < this.connectedDots.length; i++) {
                const dot = this.dots[this.connectedDots[i]];
                this.ctx.lineTo(dot.x, dot.y);
            }
            this.ctx.strokeStyle = '#8b0000';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }

        // Draw dots
        this.dots.forEach((dot, index) => {
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, 8, 0, Math.PI * 2);
            
            if (this.connectedDots.includes(index)) {
                this.ctx.fillStyle = '#48bb78';
            } else {
                this.ctx.fillStyle = '#1a365d';
            }
            this.ctx.fill();
            this.ctx.strokeStyle = '#ffd700';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Number
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(dot.num, dot.x, dot.y);
        });

        // Check completion
        if (this.connectedDots.length === this.dots.length) {
            this.fillShape();
            setTimeout(() => this.endGame(), 500);
        }
    },

    fillShape() {
        this.ctx.beginPath();
        this.ctx.moveTo(this.dots[0].x, this.dots[0].y);
        for (let i = 1; i < this.dots.length; i++) {
            this.ctx.lineTo(this.dots[i].x, this.dots[i].y);
        }
        this.ctx.closePath();
        this.ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        this.ctx.fill();
        
        AnimationManager.triggerConfetti();
    },

    bindEvents() {
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
            const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);

            // Find clicked dot
            for (let i = 0; i < this.dots.length; i++) {
                const dot = this.dots[i];
                const dist = Math.sqrt((x - dot.x) ** 2 + (y - dot.y) ** 2);
                
                if (dist < 20) {
                    // Check if it's the next expected dot
                    const expectedNum = this.connectedDots.length;
                    if (i === expectedNum) {
                        this.connectedDots.push(i);
                        this.draw();
                    }
                    break;
                }
            }
        });
    },

    endGame() {
        const result = ScoreManager.calculateConnectDotsScore(100, 30);
        
        const content = document.getElementById('activityContent');
        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">⭐</div>
                <h2 class="end-game-title">Picture Complete!</h2>
                <p style="margin-bottom: 1rem;">You revealed the star pattern!</p>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('connectDots', ${JSON.stringify({ score: result, accuracy: 100, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

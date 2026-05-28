/**
 * Coloring Game Activity
 */
const ColoringGame = {
    canvas: null,
    ctx: null,
    currentColor: '#1a365d',
    brushSize: 5,
    isDrawing: false,

    colors: [
        '#1a365d', '#8b0000', '#ffd700', '#22c55e',
        '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6',
        '#ec4899', '#06b6d4', '#84cc16', '#78350f'
    ],

    render() {
        return `
            <div class="game-container">
                <div class="game-header">
                    <div class="score-display-inline">🎨 Color the scene!</div>
                </div>
                <div class="coloring-toolbar">
                    <div class="color-picker" id="colorPicker"></div>
                    <div class="brush-size">
                        <label>Size:</label>
                        <input type="range" min="2" max="20" value="5" onchange="ColoringGame.setBrushSize(this.value)">
                    </div>
                    <button class="tool-btn active" onclick="ColoringGame.setTool('brush')">🖌️</button>
                    <button class="tool-btn" onclick="ColoringGame.setTool('eraser')">🧹</button>
                    <button class="btn-secondary" onclick="ColoringGame.clear()">🗑️ Clear</button>
                    <button class="btn-primary" onclick="ColoringGame.finish()">✅ Finish</button>
                </div>
                <canvas id="coloringCanvas" width="600" height="400" style="border: 2px solid #1a365d; border-radius: 8px; background: white; cursor: crosshair;"></canvas>
            </div>
        `;
    },

    init() {
        this.canvas = document.getElementById('coloringCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw outline for coloring (simple Civil War flag pattern)
        this.drawOutline();
        this.renderColorPicker();
        this.bindEvents();
    },

    drawOutline() {
        const ctx = this.ctx;
        ctx.strokeStyle = '#2d3748';
        ctx.lineWidth = 3;

        // Draw simple flag outline
        ctx.strokeRect(50, 50, 500, 300);
        
        // Stars area
        ctx.fillStyle = '#1a365d';
        ctx.fillRect(50, 50, 200, 120);
        
        // Draw stars
        ctx.fillStyle = 'white';
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 5; col++) {
                this.drawStar(80 + col * 35, 80 + row * 35, 10);
            }
        }

        // Stripes guide lines
        ctx.setLineDash([5, 5]);
        for (let i = 1; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(50, 50 + i * 50);
            ctx.lineTo(550, 50 + i * 50);
            ctx.stroke();
        }
        ctx.setLineDash([]);
    },

    drawStar(cx, cy, radius) {
        const ctx = this.ctx;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const x = cx + radius * Math.cos(angle);
            const y = cy + radius * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
    },

    renderColorPicker() {
        const container = document.getElementById('colorPicker');
        if (!container) return;

        container.innerHTML = this.colors.map((color, i) => `
            <div class="color-swatch ${i === 0 ? 'active' : ''}" 
                 style="background: ${color}" 
                 onclick="ColoringGame.setColor('${color}', this)"></div>
        `).join('');
    },

    setColor(color, element) {
        this.currentColor = color;
        document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
        element.classList.add('active');
    },

    setBrushSize(size) {
        this.brushSize = parseInt(size);
    },

    setTool(tool) {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        event.target.classList.add('active');
        
        if (tool === 'eraser') {
            this.currentColor = 'white';
        }
    },

    bindEvents() {
        if (!this.canvas) return;

        const getPos = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: (clientX - rect.left) * (this.canvas.width / rect.width),
                y: (clientY - rect.top) * (this.canvas.height / rect.height)
            };
        };

        const startDraw = (e) => {
            e.preventDefault();
            this.isDrawing = true;
            const pos = getPos(e);
            this.ctx.beginPath();
            this.ctx.moveTo(pos.x, pos.y);
        };

        const draw = (e) => {
            if (!this.isDrawing) return;
            e.preventDefault();
            const pos = getPos(e);
            this.ctx.strokeStyle = this.currentColor;
            this.ctx.lineWidth = this.brushSize;
            this.ctx.lineCap = 'round';
            this.ctx.lineTo(pos.x, pos.y);
            this.ctx.stroke();
        };

        const endDraw = () => {
            this.isDrawing = false;
            this.ctx.closePath();
        };

        this.canvas.addEventListener('mousedown', startDraw);
        this.canvas.addEventListener('mousemove', draw);
        this.canvas.addEventListener('mouseup', endDraw);
        this.canvas.addEventListener('mouseout', endDraw);

        this.canvas.addEventListener('touchstart', startDraw);
        this.canvas.addEventListener('touchmove', draw);
        this.canvas.addEventListener('touchend', endDraw);
    },

    clear() {
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawOutline();
    },

    finish() {
        const content = document.getElementById('activityContent');
        const result = ScoreManager.calculateColoringScore(100, true);

        content.innerHTML = `
            <div class="end-game-screen">
                <div class="end-game-icon">🎨</div>
                <h2 class="end-game-title">Artwork Complete!</h2>
                <p style="margin-bottom: 1rem;">Your Civil War masterpiece is ready!</p>
                <div class="end-game-stats">
                    <div class="end-stat">
                        <span class="end-stat-value">${result}</span>
                        <span class="end-stat-label">Points</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="GameLogic.completeActivity('coloring', ${JSON.stringify({ score: result, pagesColored: 1, completed: true }).replace(/"/g, '&quot;')})">
                    ✅ Claim Rewards
                </button>
            </div>
        `;
    },

    reset() {
        this.init();
    }
};

/**
 * Main Application Logic
 * Handles game initialization, activity management, and UI interactions
 */

const GameLogic = {
    // Activity definitions
    activities: [
        {
            id: 'maze',
            title: 'Battlefield Maze',
            description: 'Navigate through the battlefield maze to deliver important messages!',
            icon: '🗺️',
            difficulty: 3,
            maxScore: 600,
            category: 'puzzle'
        },
        {
            id: 'wordSearch',
            title: 'Civil War Word Search',
            description: 'Find hidden words related to the Civil War era!',
            icon: '🔤',
            difficulty: 2,
            maxScore: 400,
            category: 'word'
        },
        {
            id: 'wordScramble',
            title: 'Historical Word Scramble',
            description: 'Unscramble important Civil War terms and names!',
            icon: '🔣',
            difficulty: 2,
            maxScore: 400,
            category: 'word'
        },
        {
            id: 'memory',
            title: 'Memory Match',
            description: 'Match pairs of Civil War symbols and figures!',
            icon: '🃏',
            difficulty: 2,
            maxScore: 750,
            category: 'memory'
        },
        {
            id: 'connectDots',
            title: 'Connect the Dots',
            description: 'Reveal historical images by connecting numbered dots!',
            icon: '✏️',
            difficulty: 1,
            maxScore: 300,
            category: 'puzzle'
        },
        {
            id: 'trivia',
            title: 'History Trivia',
            description: 'Test your knowledge of Civil War facts!',
            icon: '❓',
            difficulty: 3,
            maxScore: 300,
            category: 'quiz'
        },
        {
            id: 'coloring',
            title: 'Historical Coloring',
            description: 'Color famous Civil War scenes and portraits!',
            icon: '🎨',
            difficulty: 1,
            maxScore: 100,
            category: 'creative'
        },
        {
            id: 'matching',
            title: 'Match the Facts',
            description: 'Match historical figures with their achievements!',
            icon: '🔗',
            difficulty: 2,
            maxScore: 450,
            category: 'memory'
        }
    ],

    /**
     * Initialize the game
     */
    init() {
        this.bindEvents();
        this.renderActivitiesGrid();
        this.updateUI();
    },

    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Auth form
        const authForm = document.getElementById('authForm');
        if (authForm) {
            authForm.addEventListener('submit', (e) => this.handleAuth(e));
        }

        // Sound toggle
        const soundToggle = document.getElementById('soundToggle');
        if (soundToggle) {
            soundToggle.addEventListener('click', () => this.toggleSound());
        }

        // Leaderboard button
        const leaderboardBtn = document.getElementById('leaderboardBtn');
        if (leaderboardBtn) {
            leaderboardBtn.addEventListener('click', () => this.openLeaderboard());
        }

        // Modal close buttons
        const modalClose = document.getElementById('modalClose');
        if (modalClose) {
            modalClose.addEventListener('click', () => this.closeActivityModal());
        }

        const leaderboardClose = document.getElementById('leaderboardClose');
        if (leaderboardClose) {
            leaderboardClose.addEventListener('click', () => this.closeLeaderboardModal());
        }

        const certificateClose = document.getElementById('certificateClose');
        if (certificateClose) {
            certificateClose.addEventListener('click', () => this.closeCertificateModal());
        }

        const levelUpContinue = document.getElementById('levelUpContinue');
        if (levelUpContinue) {
            levelUpContinue.addEventListener('click', () => this.closeLevelUpModal());
        }

        // Certificate actions
        const downloadCert = document.getElementById('downloadCert');
        if (downloadCert) {
            downloadCert.addEventListener('click', () => this.downloadCertificate());
        }

        const printCert = document.getElementById('printCert');
        if (printCert) {
            printCert.addEventListener('click', () => this.printCertificate());
        }

        const shareCert = document.getElementById('shareCert');
        if (shareCert) {
            shareCert.addEventListener('click', () => this.shareCertificate());
        }

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.add('hidden');
                    document.body.style.overflow = '';
                }
            });
        });
    },

    /**
     * Handle authentication
     */
    handleAuth(e) {
        e.preventDefault();
        
        const heroName = document.getElementById('heroName').value.trim();
        
        if (heroName.length < 3) {
            AnimationManager.shakeElement(document.getElementById('heroName'));
            return;
        }

        // Save player name
        StorageManager.updatePlayerName(heroName);
        
        // Hide auth screen, show app
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('appContainer').classList.remove('hidden');
        
        // Update UI
        this.updateUI();
        
        // Welcome animation
        AnimationManager.triggerConfetti();
        
        // Add page-load class for staggered animations
        document.body.classList.add('page-load');
    },

    /**
     * Render activities grid
     */
    renderActivitiesGrid() {
        const grid = document.getElementById('activitiesGrid');
        if (!grid) return;

        grid.innerHTML = this.activities.map(activity => {
            const completed = StorageManager.isActivityCompleted(activity.id);
            const result = StorageManager.getActivityResult(activity.id);
            const isNew = !completed && result.score === 0;
            
            let stars = '';
            for (let i = 1; i <= 3; i++) {
                if (result.stars >= i) {
                    stars += '<span class="star-filled">⭐</span>';
                } else {
                    stars += '<span class="star-empty">⭐</span>';
                }
            }

            return `
                <div class="activity-card ${completed ? 'completed' : ''} ${isNew ? 'new' : ''}" 
                     data-activity="${activity.id}"
                     onclick="GameLogic.openActivity('${activity.id}')">
                    ${isNew ? '<span class="new-badge">NEW!</span>' : ''}
                    <span class="activity-icon">${activity.icon}</span>
                    <h3 class="activity-title">${activity.title}</h3>
                    <p class="activity-description">${activity.description}</p>
                    <div class="activity-meta">
                        <div class="difficulty">
                            ${this.renderStars(activity.difficulty)}
                        </div>
                        <span class="max-score">Max: ${activity.maxScore} pts</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Render star rating
     */
    renderStars(count) {
        let stars = '';
        for (let i = 1; i <= 3; i++) {
            if (i <= count) {
                stars += '<span class="star-filled">⭐</span>';
            } else {
                stars += '<span class="star-empty">⭐</span>';
            }
        }
        return stars;
    },

    /**
     * Open activity modal
     */
    openActivity(activityId) {
        const activity = this.activities.find(a => a.id === activityId);
        if (!activity) return;

        const modal = document.getElementById('activityModal');
        const title = document.getElementById('activityTitle');
        const difficulty = document.getElementById('activityDifficulty');
        const maxScore = document.getElementById('activityMaxScore');
        const content = document.getElementById('activityContent');

        title.textContent = activity.title;
        difficulty.textContent = this.renderStars(activity.difficulty);
        maxScore.textContent = `Max: ${activity.maxScore} pts`;

        // Load activity content based on type
        content.innerHTML = this.getActivityContent(activityId);

        // Show modal
        AnimationManager.openModal(modal, modal.querySelector('.modal-content'));

        // Initialize activity
        setTimeout(() => {
            this.initializeActivity(activityId);
        }, 100);
    },

    /**
     * Get activity HTML content
     */
    getActivityContent(activityId) {
        switch (activityId) {
            case 'maze':
                return MazeGame.render();
            case 'wordSearch':
                return WordSearchGame.render();
            case 'wordScramble':
                return WordScrambleGame.render();
            case 'memory':
                return MemoryGame.render();
            case 'connectDots':
                return ConnectDotsGame.render();
            case 'trivia':
                return TriviaGame.render();
            case 'coloring':
                return ColoringGame.render();
            case 'matching':
                return MatchingGame.render();
            default:
                return '<p>Activity coming soon!</p>';
        }
    },

    /**
     * Initialize specific activity
     */
    initializeActivity(activityId) {
        switch (activityId) {
            case 'maze':
                MazeGame.init();
                break;
            case 'wordSearch':
                WordSearchGame.init();
                break;
            case 'wordScramble':
                WordScrambleGame.init();
                break;
            case 'memory':
                MemoryGame.init();
                break;
            case 'connectDots':
                ConnectDotsGame.init();
                break;
            case 'trivia':
                TriviaGame.init();
                break;
            case 'coloring':
                ColoringGame.init();
                break;
            case 'matching':
                MatchingGame.init();
                break;
        }
    },

    /**
     * Close activity modal
     */
    closeActivityModal() {
        const modal = document.getElementById('activityModal');
        AnimationManager.closeModal(modal, () => {
            this.renderActivitiesGrid();
            this.updateUI();
        });
    },

    /**
     * Complete activity
     */
    completeActivity(activityId, result) {
        // Save result
        StorageManager.saveActivityResult(activityId, {
            ...result,
            completed: true
        });

        // Add score
        StorageManager.addScore(result.score);

        // Check achievements
        const playerData = StorageManager.getPlayerData();
        const achievements = ScoreManager.checkAchievements(activityId, result, playerData);
        
        achievements.forEach(achievement => {
            if (StorageManager.addAchievement(achievement)) {
                StorageManager.addBadge(achievement);
                this.showAchievementNotification(achievement);
            }
        });

        // Check level up
        const oldLevel = playerData.level;
        const newLevel = StorageManager.calculateLevel(playerData.totalScore);
        
        if (newLevel !== oldLevel) {
            this.showLevelUp(newLevel);
        }

        // Check for certificate eligibility
        const completedCount = StorageManager.getCompletedActivitiesCount();
        if (completedCount === 8) {
            setTimeout(() => this.showCertificate(), 1000);
        }

        // Celebration
        AnimationManager.triggerConfetti();

        // Update UI
        this.updateUI();
    },

    /**
     * Show achievement notification
     */
    showAchievementNotification(achievementId) {
        const badge = ScoreManager.getBadgeIcon(achievementId);
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <span class="achievement-icon">${badge.icon}</span>
                <div class="achievement-text">
                    <h4>Achievement Unlocked!</h4>
                    <p>${badge.name}</p>
                </div>
            </div>
        `;
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.5s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.5s ease reverse';
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    },

    /**
     * Show level up modal
     */
    showLevelUp(level) {
        const modal = document.getElementById('levelUpModal');
        const medal = document.getElementById('levelUpMedal');
        const levelName = document.getElementById('newLevelName');
        const particles = document.getElementById('levelUpParticles');

        medal.textContent = ScoreManager.getLevelIcon(level);
        levelName.textContent = level;

        // Clear and create particles
        particles.innerHTML = '';
        AnimationManager.createLevelUpParticles(particles);

        AnimationManager.openModal(modal, modal.querySelector('.modal-content'));
        AnimationManager.triggerMassiveConfetti();
    },

    /**
     * Close level up modal
     */
    closeLevelUpModal() {
        const modal = document.getElementById('levelUpModal');
        AnimationManager.closeModal(modal);
    },

    /**
     * Open leaderboard
     */
    openLeaderboard() {
        const modal = document.getElementById('leaderboardModal');
        const list = document.getElementById('leaderboardList');
        const leaderboard = StorageManager.getLeaderboard();
        const playerData = StorageManager.getPlayerData();

        list.innerHTML = leaderboard.map((player, index) => {
            const isCurrentUser = player.name === playerData.name;
            const rankClass = index < 3 ? `rank-${index + 1}` : '';
            
            return `
                <div class="leaderboard-item ${index < 3 ? 'top-3' : ''} ${isCurrentUser ? 'current-user' : ''}">
                    <span class="rank ${rankClass}">#${index + 1}</span>
                    <div class="avatar">${player.name.charAt(0).toUpperCase()}</div>
                    <div class="player-details">
                        <div class="name">${player.name}</div>
                        <div class="level">${ScoreManager.getLevelIcon(player.level)} ${player.level}</div>
                    </div>
                    <span class="total-score">${player.totalScore.toLocaleString()}</span>
                </div>
            `;
        }).join('');

        AnimationManager.openModal(modal, modal.querySelector('.modal-content'));
    },

    /**
     * Close leaderboard modal
     */
    closeLeaderboardModal() {
        const modal = document.getElementById('leaderboardModal');
        AnimationManager.closeModal(modal);
    },

    /**
     * Show certificate
     */
    showCertificate() {
        const modal = document.getElementById('certificateModal');
        const playerData = StorageManager.getPlayerData();

        document.getElementById('certPlayerName').textContent = playerData.name;
        document.getElementById('certScore').textContent = playerData.totalScore.toLocaleString();
        document.getElementById('certLevel').textContent = playerData.level;
        document.getElementById('certDate').textContent = new Date().toLocaleDateString();

        AnimationManager.openModal(modal, modal.querySelector('.modal-content'));
        AnimationManager.triggerMassiveConfetti();
    },

    /**
     * Close certificate modal
     */
    closeCertificateModal() {
        const modal = document.getElementById('certificateModal');
        AnimationManager.closeModal(modal);
    },

    /**
     * Download certificate as PDF
     */
    downloadCertificate() {
        alert('PDF download feature would use jsPDF library in production!');
    },

    /**
     * Print certificate
     */
    printCertificate() {
        window.print();
    },

    /**
     * Share certificate
     */
    shareCertificate() {
        const playerData = StorageManager.getPlayerData();
        const text = `I just completed Civil War Adventure with ${playerData.totalScore} points at ${playerData.level} level! Can you beat my score?`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Civil War Adventure',
                text: text,
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(text);
            alert('Share text copied to clipboard!');
        }
    },

    /**
     * Toggle sound
     */
    toggleSound() {
        const enabled = StorageManager.toggleSound();
        const soundOn = document.querySelector('.sound-on');
        const soundOff = document.querySelector('.sound-off');
        
        if (soundOn && soundOff) {
            if (enabled) {
                soundOn.classList.remove('hidden');
                soundOff.classList.add('hidden');
            } else {
                soundOn.classList.add('hidden');
                soundOff.classList.remove('hidden');
            }
        }
    },

    /**
     * Update all UI elements
     */
    updateUI() {
        const playerData = StorageManager.getPlayerData();

        // Player name
        const playerNameDisplay = document.getElementById('playerNameDisplay');
        if (playerNameDisplay) {
            playerNameDisplay.textContent = playerData.name;
        }

        // Score
        const totalScore = document.getElementById('totalScore');
        if (totalScore) {
            AnimationManager.animateScore(totalScore, 0, playerData.totalScore, 1500);
        }

        // Level badge
        const levelBadge = document.getElementById('levelBadge');
        if (levelBadge) {
            levelBadge.innerHTML = `
                <span class="level-icon">${ScoreManager.getLevelIcon(playerData.level)}</span>
                <span class="level-name">${playerData.level}</span>
            `;
        }

        // Progress
        const completedCount = StorageManager.getCompletedActivitiesCount();
        const completedEl = document.getElementById('completedCount');
        if (completedEl) {
            completedEl.textContent = `${completedCount}/8`;
        }

        // Circular progress
        const progressCircle = document.getElementById('overallProgress');
        if (progressCircle) {
            const percentage = (completedCount / 8) * 100;
            AnimationManager.updateCircularProgress(progressCircle, percentage);
        }

        // Next reward
        const nextReward = document.getElementById('nextReward');
        if (nextReward) {
            const levelProgress = StorageManager.getLevelProgress(playerData.totalScore);
            if (levelProgress.next) {
                nextReward.innerHTML = `
                    <div class="reward-icon">${ScoreManager.getLevelIcon(levelProgress.next)}</div>
                    <div class="reward-info">
                        <span class="reward-name">${levelProgress.next} Level</span>
                        <span class="reward-progress">${levelProgress.pointsToNext} pts needed</span>
                    </div>
                `;
            } else {
                nextReward.innerHTML = `
                    <div class="reward-icon">👑</div>
                    <div class="reward-info">
                        <span class="reward-name">Max Level!</span>
                        <span class="reward-progress">You're a legend!</span>
                    </div>
                `;
            }
        }

        // Mini leaderboard
        const miniLeaderboard = document.getElementById('miniLeaderboard');
        if (miniLeaderboard) {
            const leaderboard = StorageManager.getLeaderboard();
            miniLeaderboard.innerHTML = leaderboard.slice(0, 3).map((player, index) => `
                <div class="mini-leaderboard-item">
                    <span class="mini-rank">${index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</span>
                    <span class="mini-player">${player.name}</span>
                    <span class="mini-score">${player.totalScore}</span>
                </div>
            `).join('');
        }

        // Badges
        const badgesContainer = document.getElementById('badgesContainer');
        if (badgesContainer) {
            const badges = StorageManager.getBadges();
            
            if (badges.length === 0) {
                badgesContainer.innerHTML = `
                    <div class="badge-lock">🔒</div>
                    <span class="badge-hint">Complete activities to unlock badges!</span>
                `;
            } else {
                const allBadges = Object.keys(ScoreManager.getBadgeIcon('speedDemon').icon ? 
                    { speedDemon: {}, perfectAim: {}, memoryMaster: {}, quickThinker: {}, artist: {}, historyBuff: {}, hotStreak: {}, perfectionist: {}, civilWarHero: {} } : {});
                
                badgesContainer.innerHTML = allBadges.map(badgeId => {
                    const badge = ScoreManager.getBadgeIcon(badgeId);
                    const unlocked = badges.includes(badgeId);
                    
                    return `
                        <div class="badge-item ${unlocked ? '' : 'locked'}" 
                             data-tooltip="${badge.name}: ${badge.description}">
                            ${unlocked ? badge.icon : '🔒'}
                        </div>
                    `;
                }).join('');
            }
        }
    }
};

// Initialize game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GameLogic.init());
} else {
    GameLogic.init();
}

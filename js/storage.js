/**
 * Storage Manager
 * Handles all localStorage operations for player data, scores, and progress
 */

const StorageManager = {
    KEYS: {
        PLAYER_DATA: 'civilWar_playerData',
        LEADERBOARD: 'civilWar_leaderboard',
        SETTINGS: 'civilWar_settings'
    },

    /**
     * Initialize default data if not exists
     */
    init() {
        if (!localStorage.getItem(this.KEYS.PLAYER_DATA)) {
            this.savePlayerData(this.getDefaultPlayerData());
        }
        if (!localStorage.getItem(this.KEYS.LEADERBOARD)) {
            this.saveLeaderboard(this.getDefaultLeaderboard());
        }
        if (!localStorage.getItem(this.KEYS.SETTINGS)) {
            this.saveSettings({ sound: true, music: true, volume: 80 });
        }
    },

    /**
     * Get default player data structure
     */
    getDefaultPlayerData() {
        return {
            name: '',
            totalScore: 0,
            level: 'Bronze',
            activities: {
                maze: { completed: false, score: 0, stars: 0, bestTime: null },
                wordSearch: { completed: false, score: 0, time: null },
                wordScramble: { completed: false, score: 0, hintsUsed: 0 },
                memory: { completed: false, score: 0, moves: 0, time: null },
                connectDots: { completed: false, score: 0, accuracy: 0 },
                trivia: { completed: false, score: 0, correctAnswers: 0, streak: 0 },
                coloring: { completed: false, score: 0, pagesColored: 0 },
                matching: { completed: false, score: 0, errors: 0, time: null }
            },
            achievements: [],
            badges: [],
            createdAt: new Date().toISOString(),
            lastPlayed: new Date().toISOString()
        };
    },

    /**
     * Get default leaderboard data
     */
    getDefaultLeaderboard() {
        return [
            { name: 'General Grant', totalScore: 5500, level: 'Diamond', activitiesCompleted: 8 },
            { name: 'Lady Liberty', totalScore: 4800, level: 'Platinum', activitiesCompleted: 8 },
            { name: 'Captain Lincoln', totalScore: 3500, level: 'Gold', activitiesCompleted: 7 },
            { name: 'Sherman March', totalScore: 2800, level: 'Gold', activitiesCompleted: 6 },
            { name: 'Rebel Rose', totalScore: 2200, level: 'Silver', activitiesCompleted: 5 },
            { name: 'Union Jack', totalScore: 1800, level: 'Silver', activitiesCompleted: 4 },
            { name: 'Dixie Daisy', totalScore: 1200, level: 'Silver', activitiesCompleted: 3 },
            { name: 'Blue Coat', totalScore: 800, level: 'Bronze', activitiesCompleted: 2 },
            { name: 'Gray Ghost', totalScore: 400, level: 'Bronze', activitiesCompleted: 1 },
            { name: 'Fresh Recruit', totalScore: 100, level: 'Bronze', activitiesCompleted: 1 }
        ];
    },

    /**
     * Player Data Operations
     */
    getPlayerData() {
        const data = localStorage.getItem(this.KEYS.PLAYER_DATA);
        return data ? JSON.parse(data) : this.getDefaultPlayerData();
    },

    savePlayerData(data) {
        data.lastPlayed = new Date().toISOString();
        localStorage.setItem(this.KEYS.PLAYER_DATA, JSON.stringify(data));
    },

    updatePlayerName(name) {
        const data = this.getPlayerData();
        data.name = name;
        this.savePlayerData(data);
        return data;
    },

    updateTotalScore(score) {
        const data = this.getPlayerData();
        data.totalScore = score;
        data.level = this.calculateLevel(score);
        this.savePlayerData(data);
        return data;
    },

    addScore(points) {
        const data = this.getPlayerData();
        data.totalScore += points;
        data.level = this.calculateLevel(data.totalScore);
        this.savePlayerData(data);
        return data;
    },

    /**
     * Activity Operations
     */
    saveActivityResult(activityId, result) {
        const data = this.getPlayerData();
        data.activities[activityId] = { ...data.activities[activityId], ...result };
        this.savePlayerData(data);
        return data;
    },

    getActivityResult(activityId) {
        const data = this.getPlayerData();
        return data.activities[activityId] || {};
    },

    isActivityCompleted(activityId) {
        const data = this.getPlayerData();
        return data.activities[activityId]?.completed || false;
    },

    getCompletedActivitiesCount() {
        const data = this.getPlayerData();
        return Object.values(data.activities).filter(a => a.completed).length;
    },

    /**
     * Achievement & Badge Operations
     */
    addAchievement(achievementId) {
        const data = this.getPlayerData();
        if (!data.achievements.includes(achievementId)) {
            data.achievements.push(achievementId);
            this.savePlayerData(data);
            return true;
        }
        return false;
    },

    addBadge(badgeId) {
        const data = this.getPlayerData();
        if (!data.badges.includes(badgeId)) {
            data.badges.push(badgeId);
            this.savePlayerData(data);
            return true;
        }
        return false;
    },

    hasBadge(badgeId) {
        const data = this.getPlayerData();
        return data.badges.includes(badgeId);
    },

    getBadges() {
        const data = this.getPlayerData();
        return data.badges;
    },

    /**
     * Level Calculation
     */
    calculateLevel(score) {
        if (score >= 5000) return 'Diamond';
        if (score >= 3001) return 'Platinum';
        if (score >= 1501) return 'Gold';
        if (score >= 501) return 'Silver';
        return 'Bronze';
    },

    getLevelProgress(score) {
        const levels = {
            Bronze: { min: 0, max: 500 },
            Silver: { min: 501, max: 1500 },
            Gold: { min: 1501, max: 3000 },
            Platinum: { min: 3001, max: 5000 },
            Diamond: { min: 5001, max: 10000 }
        };
        
        const level = this.calculateLevel(score);
        const range = levels[level];
        const progress = ((score - range.min) / (range.max - range.min)) * 100;
        
        return {
            current: level,
            next: Object.keys(levels)[Object.keys(levels).indexOf(level) + 1] || null,
            progress: Math.min(100, Math.max(0, progress)),
            pointsToNext: range.max - score
        };
    },

    /**
     * Leaderboard Operations
     */
    getLeaderboard() {
        const data = localStorage.getItem(this.KEYS.LEADERBOARD);
        return data ? JSON.parse(data) : this.getDefaultLeaderboard();
    },

    saveLeaderboard(data) {
        localStorage.setItem(this.KEYS.LEADERBOARD, JSON.stringify(data));
    },

    addToLeaderboard(playerData) {
        const leaderboard = this.getLeaderboard();
        const currentPlayer = this.getPlayerData();
        
        const entry = {
            name: playerData.name || currentPlayer.name,
            totalScore: playerData.totalScore || currentPlayer.totalScore,
            level: playerData.level || currentPlayer.level,
            activitiesCompleted: Object.values(playerData.activities || currentPlayer.activities)
                .filter(a => a.completed).length
        };
        
        leaderboard.push(entry);
        leaderboard.sort((a, b) => b.totalScore - a.totalScore);
        leaderboard.splice(10); // Keep only top 10
        
        this.saveLeaderboard(leaderboard);
        return leaderboard;
    },

    getPlayerRank() {
        const leaderboard = this.getLeaderboard();
        const currentPlayer = this.getPlayerData();
        const index = leaderboard.findIndex(p => p.name === currentPlayer.name);
        return index !== -1 ? index + 1 : null;
    },

    /**
     * Settings Operations
     */
    getSettings() {
        const data = localStorage.getItem(this.KEYS.SETTINGS);
        return data ? JSON.parse(data) : { sound: true, music: true, volume: 80 };
    },

    saveSettings(settings) {
        localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
    },

    toggleSound() {
        const settings = this.getSettings();
        settings.sound = !settings.sound;
        this.saveSettings(settings);
        return settings.sound;
    },

    /**
     * Reset all data (for testing/debugging)
     */
    resetAll() {
        localStorage.removeItem(this.KEYS.PLAYER_DATA);
        localStorage.removeItem(this.KEYS.LEADERBOARD);
        localStorage.removeItem(this.KEYS.SETTINGS);
        this.init();
    },

    /**
     * Export data as JSON
     */
    exportData() {
        return {
            player: this.getPlayerData(),
            leaderboard: this.getLeaderboard(),
            settings: this.getSettings(),
            exportedAt: new Date().toISOString()
        };
    },

    /**
     * Import data from JSON
     */
    importData(data) {
        if (data.player) this.savePlayerData(data.player);
        if (data.leaderboard) this.saveLeaderboard(data.leaderboard);
        if (data.settings) this.saveSettings(data.settings);
    }
};

// Initialize storage on load
StorageManager.init();

/**
 * Score Manager
 * Handles score calculations, level progression, and achievements
 */

const ScoreManager = {
    // Base scores for each activity
    BASE_SCORES: {
        maze: 300,
        wordSearch: 200,
        wordScramble: 200,
        memory: 500,
        connectDots: 250,
        trivia: 100,
        coloring: 50,
        matching: 300
    },

    // Multipliers
    MULTIPLIERS: {
        threeStars: 2,
        twoStars: 1.5,
        oneStar: 1,
        speedBonus: 1.2,
        perfectScore: 1.5,
        streakBonus: 0.1 // per consecutive streak
    },

    /**
     * Calculate Maze Score
     * @param {number} time - Time in seconds
     * @param {boolean} usedHint - Whether hint was used
     */
    calculateMazeScore(time, usedHint = false) {
        let stars = 1;
        let baseScore = this.BASE_SCORES.maze;

        if (time < 30) {
            stars = 3;
            baseScore *= this.MULTIPLIERS.threeStars;
        } else if (time < 60) {
            stars = 2;
            baseScore *= this.MULTIPLIERS.twoStars;
        }

        // Speed bonus for very fast completion
        if (time < 20) {
            baseScore *= this.MULTIPLIERS.speedBonus;
        }

        // Penalty for using hint
        if (usedHint) {
            baseScore -= 10;
        }

        return {
            score: Math.round(baseScore),
            stars: stars,
            time: time
        };
    },

    /**
     * Calculate Word Search Score
     * @param {number} wordsFound - Number of words found
     * @param {number} totalTime - Total time in seconds
     * @param {number} totalWords - Total words to find
     */
    calculateWordSearchScore(wordsFound, totalTime, totalWords) {
        let score = wordsFound * this.BASE_SCORES.wordSearch;

        // Bonus for finding all words
        if (wordsFound === totalWords) {
            score *= this.MULTIPLIERS.perfectScore;
        }

        // Speed bonus
        if (totalTime < 60) {
            score *= this.MULTIPLIERS.speedBonus;
        }

        return Math.round(score);
    },

    /**
     * Calculate Word Scramble Score
     * @param {number} baseScore - Base score for the word
     * @param {number} timeUsed - Time used in seconds
     * @param {number} hintsUsed - Number of hints used
     */
    calculateWordScrambleScore(baseScore, timeUsed, hintsUsed) {
        let score = baseScore || this.BASE_SCORES.wordScramble;

        // Deduct for time
        score -= timeUsed * 2;

        // Deduct for hints
        score -= hintsUsed * 20;

        // Speed bonus
        if (timeUsed < 60) {
            score *= this.MULTIPLIERS.speedBonus;
        }

        return Math.max(10, Math.round(score));
    },

    /**
     * Calculate Memory Game Score
     * @param {number} moves - Number of moves made
     * @param {number} time - Time in seconds
     * @param {number} totalPairs - Total pairs to match
     */
    calculateMemoryScore(moves, time, totalPairs) {
        let score = this.BASE_SCORES.memory;

        // Deduct for extra moves
        const optimalMoves = totalPairs * 2;
        const extraMoves = moves - optimalMoves;
        score -= extraMoves * 10;

        // Time penalty
        score -= Math.floor(time / 10);

        // Bonus for perfect game
        if (moves === optimalMoves) {
            score *= this.MULTIPLIERS.perfectScore;
        }

        return Math.max(50, Math.round(score));
    },

    /**
     * Calculate Connect Dots Score
     * @param {number} accuracy - Accuracy percentage (0-100)
     * @param {number} time - Time in seconds
     */
    calculateConnectDotsScore(accuracy, time) {
        let score = this.BASE_SCORES.connectDots;

        // Accuracy multiplier
        score *= (accuracy / 100);

        // Speed bonus
        if (time < 60) {
            score *= this.MULTIPLIERS.speedBonus;
        }

        return Math.round(score);
    },

    /**
     * Calculate Trivia Score
     * @param {number} correctAnswers - Number of correct answers
     * @param {number} totalQuestions - Total questions
     * @param {number} streak - Current streak
     * @param {number} avgTimePerQuestion - Average time per question
     */
    calculateTriviaScore(correctAnswers, totalQuestions, streak, avgTimePerQuestion) {
        let score = correctAnswers * this.BASE_SCORES.trivia;

        // Streak bonus
        if (streak >= 5) {
            score += score * (this.MULTIPLIERS.streakBonus * streak);
        }

        // Perfect score bonus
        if (correctAnswers === totalQuestions) {
            score *= this.MULTIPLIERS.perfectScore;
        }

        // Speed bonus for quick answers
        if (avgTimePerQuestion < 10) {
            score *= this.MULTIPLIERS.speedBonus;
        }

        return Math.round(score);
    },

    /**
     * Calculate Coloring Score
     * @param {number} areasColored - Number of areas colored
     * @param {boolean} completed - Whether page was completed
     */
    calculateColoringScore(areasColored, completed) {
        let score = this.BASE_SCORES.coloring;

        if (completed) {
            score *= 2;
        }

        return score;
    },

    /**
     * Calculate Matching Score
     * @param {number} errors - Number of errors made
     * @param {number} time - Time in seconds
     * @param {number} totalMatches - Total matches to make
     */
    calculateMatchingScore(errors, time, totalMatches) {
        let score = this.BASE_SCORES.matching;

        // Deduct for errors
        score -= errors * 20;

        // Time penalty
        score -= Math.floor(time / 10);

        // Perfect bonus
        if (errors === 0) {
            score *= this.MULTIPLIERS.perfectScore;
        }

        return Math.max(50, Math.round(score));
    },

    /**
     * Check and award achievements
     */
    checkAchievements(activityId, result, playerData) {
        const achievements = [];

        switch (activityId) {
            case 'maze':
                if (result.stars === 3) {
                    achievements.push('speedDemon');
                }
                break;

            case 'trivia':
                if (result.correctAnswers === result.totalQuestions) {
                    achievements.push('perfectAim');
                }
                if (result.streak >= 5) {
                    achievements.push('hotStreak');
                }
                break;

            case 'memory':
                if (result.moves <= 20) {
                    achievements.push('memoryMaster');
                }
                break;

            case 'wordScramble':
                if (result.time < 60) {
                    achievements.push('quickThinker');
                }
                break;

            case 'coloring':
                if (playerData.activities.coloring.pagesColored >= 5) {
                    achievements.push('artist');
                }
                break;
        }

        // Check for completing all activities
        const completedCount = Object.values(playerData.activities).filter(a => a.completed).length;
        if (completedCount === 8) {
            achievements.push('historyBuff');
        }

        // Check for perfectionist (3 stars in all activities)
        const allThreeStars = Object.values(playerData.activities).every(a => a.stars === 3);
        if (allThreeStars) {
            achievements.push('perfectionist');
        }

        return achievements;
    },

    /**
     * Get badge icon by ID
     */
    getBadgeIcon(badgeId) {
        const badges = {
            speedDemon: { icon: '⚡', name: 'Speed Demon', description: 'Complete maze in under 30 seconds' },
            perfectAim: { icon: '🎯', name: 'Perfect Aim', description: 'Get 100% on trivia' },
            memoryMaster: { icon: '🧠', name: 'Memory Master', description: 'Complete memory in under 20 moves' },
            quickThinker: { icon: '💭', name: 'Quick Thinker', description: 'Solve word scramble in under 60 seconds' },
            artist: { icon: '🎨', name: 'Artist', description: 'Color 5 pages' },
            historyBuff: { icon: '📚', name: 'History Buff', description: 'Complete all activities' },
            hotStreak: { icon: '🔥', name: 'Hot Streak', description: 'Get 5+ streak in trivia' },
            perfectionist: { icon: '💎', name: 'Perfectionist', description: 'Get 3 stars in all activities' },
            civilWarHero: { icon: '🏆', name: 'Civil War Hero', description: 'Reach Diamond level' }
        };
        return badges[badgeId] || { icon: '🏅', name: badgeId, description: '' };
    },

    /**
     * Get level icon
     */
    getLevelIcon(level) {
        const icons = {
            Bronze: '🥉',
            Silver: '🥈',
            Gold: '🥇',
            Platinum: '💎',
            Diamond: '💠'
        };
        return icons[level] || '🥉';
    },

    /**
     * Trigger confetti celebration
     */
    triggerConfetti() {
        if (typeof confetti !== 'undefined') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#ffd700', '#1a365d', '#8b0000']
            });
        }
    },

    /**
     * Animate score counter
     */
    animateScoreCounter(element, start, end, duration = 1000) {
        const range = end - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            
            const current = Math.round(start + (range * ease));
            element.textContent = current.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }
};

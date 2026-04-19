export default class Scoreboard {
    constructor() {
        this.storageKey = 'numberNexusScores';
        this.scores = this.loadScores();
    }

    loadScores() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : { easy: [], medium: [], hard: [] };
        } catch (error) {
            console.error("Error loading scores from LocalStorage", error);
            return { easy: [], medium: [], hard: [] };
        }
    }

    saveScores() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.scores));
        } catch (error) {
            console.error("Error saving scores to LocalStorage", error);
        }
    }

    nameExists(name) {
        if (!name) return false;
        const lowerName = name.toLowerCase();
        for (const diff in this.scores) {
            if (this.scores[diff].some(score => score.name.toLowerCase() === lowerName)) {
                return true;
            }
        }
        return false;
    }

    addScore(difficulty, name, attempts, time) {
        const newScore = {
            name: name || 'Anonymous',
            attempts,
            time,
            date: new Date().toISOString()
        };

        this.scores[difficulty].push(newScore);
        
        // Sort: least attempts first, then fastest time
        this.scores[difficulty].sort((a, b) => {
            if (a.attempts !== b.attempts) {
                return a.attempts - b.attempts;
            }
            return a.time - b.time;
        });

        // Keep top 10
        if (this.scores[difficulty].length > 10) {
            this.scores[difficulty] = this.scores[difficulty].slice(0, 10);
        }

        this.saveScores();
    }

    getScores(difficulty) {
        return this.scores[difficulty] || [];
    }

    clearAll() {
        this.scores = { easy: [], medium: [], hard: [] };
        this.saveScores();
    }
}

export default class GameEngine {
    constructor() {
        this.difficulties = {
            easy: { min: 1, max: 50, attempts: 10, timeLimit: 60 },
            medium: { min: 1, max: 100, attempts: 7, timeLimit: 60 },
            hard: { min: 1, max: 500, attempts: 5, timeLimit: 60 }
        };
        
        this.currentDifficulty = 'medium';
        this.resetState();
    }

    resetState() {
        this.targetNumber = null;
        this.attemptsUsed = 0;
        this.timeElapsed = 0;
        this.timerInterval = null;
        this.status = 'idle'; // idle, playing, won, lost
    }

    setDifficulty(level) {
        if (this.difficulties[level]) {
            this.currentDifficulty = level;
        }
    }

    getSettings() {
        return this.difficulties[this.currentDifficulty];
    }

    start() {
        this.resetState();
        const settings = this.getSettings();
        
        // Cryptographically secure random number generation
        const range = settings.max - settings.min + 1;
        const randomBuffer = new Uint32Array(1);
        window.crypto.getRandomValues(randomBuffer);
        const randomNum = randomBuffer[0] / (0xffffffff + 1);
        
        this.targetNumber = Math.floor(randomNum * range) + settings.min;
        this.status = 'playing';
        
        console.log(`[Debug] Target: ${this.targetNumber} (shh...)`);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    makeGuess(guess) {
        if (this.status !== 'playing') return { status: 'error', message: 'Game not active' };
        
        const settings = this.getSettings();
        const numGuess = parseInt(guess, 10);

        if (isNaN(numGuess)) {
            return { status: 'invalid', message: 'Please enter a valid number.' };
        }

        if (numGuess < settings.min || numGuess > settings.max) {
            return { status: 'invalid', message: `Number must be between ${settings.min} and ${settings.max}.` };
        }

        this.attemptsUsed++;
        
        if (numGuess === this.targetNumber) {
            this.status = 'won';
            this.stopTimer();
            return { status: 'won', message: 'Correct! You guessed it!', attempts: this.attemptsUsed, time: this.timeElapsed };
        }

        if (this.attemptsUsed >= settings.attempts) {
            this.status = 'lost';
            this.stopTimer();
            return { status: 'lost', message: `Game Over! The number was ${this.targetNumber}.`, attempts: this.attemptsUsed };
        }

        return {
            status: numGuess < this.targetNumber ? 'low' : 'high',
            message: numGuess < this.targetNumber ? 'Too Low!' : 'Too High!',
            attempts: this.attemptsUsed,
            needsHint: this.attemptsUsed >= 3 // Show hint after 3 failed attempts
        };
    }

    generateHint() {
        if (!this.targetNumber) return "";
        
        const hints = [];
        if (this.targetNumber % 2 === 0) hints.push("The number is even.");
        else hints.push("The number is odd.");
        
        if (this.targetNumber % 5 === 0) hints.push("The number is a multiple of 5.");
        if (this.targetNumber % 3 === 0) hints.push("The number is divisible by 3.");
        
        const settings = this.getSettings();
        const offset = Math.max(1, Math.floor((settings.max - settings.min) * 0.1)); // 10% offset
        const hintMin = Math.max(settings.min, this.targetNumber - offset);
        const hintMax = Math.min(settings.max, this.targetNumber + offset);
        hints.push(`The number is between ${hintMin} and ${hintMax}.`);
        
        // Return a random hint
        return "Hint: " + hints[Math.floor(Math.random() * hints.length)];
    }
}

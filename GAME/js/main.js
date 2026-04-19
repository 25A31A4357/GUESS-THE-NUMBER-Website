import GameEngine from './GameEngine.js';
import Scoreboard from './Scoreboard.js';
import UIController from './UIController.js';

document.addEventListener('DOMContentLoaded', () => {
    const gameEngine = new GameEngine();
    const scoreboard = new Scoreboard();
    const uiController = new UIController(gameEngine, scoreboard);
    
    console.log("GUESS THE NUMBER Initialized");
});

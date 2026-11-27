// Gobble Dash — boot the game.
// One job: size the canvas to its 1280x720 stage, build the game, and start
// its frame loop. Nothing else lives here.

import { VIEW } from './config.js';
import { Game } from './game.js';

const canvas = document.getElementById('stage');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = new Game(canvas);
game.start();

import { Chess } from './chess.js';

const MOVE_DELAY_MS = 500;
const FILES = 'abcdefgh';

const boardEl = document.getElementById('board');
const squares = {};

// Build the 64 squares once; afterwards only the changed ones are touched.
for (let rank = 8; rank >= 1; rank--) {
    for (let f = 0; f < 8; f++) {
        const sq = document.createElement('div');
        sq.className = (f + rank) % 2 ? 'sq' : 'sq light';
        if (f === 0) sq.dataset.rank = rank;
        if (rank === 1) sq.dataset.file = FILES[f];
        squares[FILES[f] + rank] = sq;
        boardEl.appendChild(sq);
    }
}

const game = new Chess();
let timer = null;

function render() {
    game.board().forEach((row, r) => {
        row.forEach((piece, f) => {
            const sq = squares[FILES[f] + (8 - r)];
            const p = piece ? piece.color + piece.type.toUpperCase() : '';
            if (sq.dataset.p !== p) sq.dataset.p = p;
        });
    });
}

function step() {
    timer = null;

    if (game.game_over()) {
        game.reset();
    } else {
        const moves = game.moves();
        game.move(moves[Math.floor(Math.random() * moves.length)]);
    }

    render();
    schedule();
}

function schedule() {
    if (!timer && !document.hidden) timer = setTimeout(step, MOVE_DELAY_MS);
}

// Stop playing while the tab is in the background.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearTimeout(timer);
        timer = null;
    } else {
        schedule();
    }
});

render();
schedule();

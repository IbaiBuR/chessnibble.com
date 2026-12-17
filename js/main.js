import { Chess } from './chess.js';

const MOVE_DELAY_MS = 500;
const GAME_OVER_DELAY_MS = 3000; // time to read the result before a new game
const FILES = 'abcdefgh';

const boardEl = document.getElementById('board');
const movesEl = document.querySelector('.moves');
const moveListEl = document.getElementById('move-list');
const resultEl = document.getElementById('result');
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

// Move list: one <li> per full move, white and black moves as <span>s.
function addMove(move) {
    let li = moveListEl.lastElementChild;
    if (move.color === 'w') {
        li = document.createElement('li');
        moveListEl.appendChild(li);
    }
    const span = document.createElement('span');
    span.textContent = move.san;
    li.appendChild(span);
    movesEl.scrollTop = movesEl.scrollHeight;
}

function result() {
    if (game.in_checkmate()) return game.turn() === 'w' ? '0-1' : '1-0';
    return '½-½';
}

function step() {
    timer = null;

    if (game.game_over()) {
        game.reset();
        moveListEl.replaceChildren();
        resultEl.textContent = '';
    } else {
        const moves = game.moves();
        addMove(game.move(moves[Math.floor(Math.random() * moves.length)]));
        if (game.game_over()) {
            resultEl.textContent = result();
            movesEl.scrollTop = movesEl.scrollHeight;
        }
    }

    render();
    schedule();
}

function schedule() {
    const delay = game.game_over() ? GAME_OVER_DELAY_MS : MOVE_DELAY_MS;
    if (!timer && !document.hidden) timer = setTimeout(step, delay);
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

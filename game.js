(() => {
  'use strict';

  const SIZE = 7;
  const LEVELS = [
    { name: 'Sweet Start', emoji: '🍬', accent: '#FFD600', moves: 24, target: 4000, pieces: ['n1', 'n2', 'n3', 'n4', 'n5'] },
    { name: 'Sugar Rush', emoji: '🍭', accent: '#FF6D00', moves: 23, target: 4600, pieces: ['n6', 'n7', 'n8', 'n1', 'n3', 'n5'] },
    { name: 'Jungle Roar', emoji: '🦁', accent: '#2E7D32', moves: 22, target: 5200, pieces: ['n1', 'n2', 'n3', 'n6', 'n7', 'n8', 'n4'] },
    { name: 'Horror Night', emoji: '👻', accent: '#7B1FA2', moves: 22, target: 5800, pieces: ['n6', 'n7', 'n8', 'a1', 'a2', 'a3', 'a4'] },
    { name: 'Pirate Bay', emoji: '⚓', accent: '#1565C0', moves: 21, target: 6400, pieces: ['a1', 'a2', 'a3', 'a4', 'n1', 'n3', 'n6'] },
    { name: 'Crystal Cave', emoji: '💎', accent: '#00E5FF', moves: 20, target: 7000, pieces: ['a1', 'a2', 'a3', 'a4', 'c1', 'c2', 'n4', 'n8'] },
    { name: 'Dragon\'s Lair', emoji: '🐉', accent: '#D50000', moves: 20, target: 7600, pieces: ['c1', 'c2', 'c3', 'c4', 'a1', 'a2', 'a3', 'a4'] },
    { name: 'Space Odyssey', emoji: '🚀', accent: '#304FFE', moves: 19, target: 8200, pieces: ['c1', 'c2', 'c3', 'c4', 'h1', 'h2', 'h3', 'h4'] },
    { name: 'Candy Storm', emoji: '⚡', accent: '#FF6F00', moves: 18, target: 9000, pieces: ['h1', 'h2', 'h3', 'h4', 'c1', 'c2', 'c3', 'c4', 'n1'] },
    { name: 'Ultimate Mix', emoji: '🔥', accent: '#FF1744', moves: 18, target: 10000, pieces: ['n1', 'n8', 'a1', 'a4', 'c1', 'c4', 'h1', 'h2', 'h3', 'h4'] }
  ];

  const levelStrip = document.getElementById('levelStrip');
  const levelTitle = document.getElementById('levelTitle');
  const worldName = document.getElementById('worldName');
  const nextLevelButton = document.getElementById('nextLevelButton');
  const urlLevel = Number(new URLSearchParams(window.location.search).get('level'));
  let currentLevel = Number.isInteger(urlLevel) && urlLevel >= 1 && urlLevel <= 10 ? urlLevel : 1;

  const boardElement = document.getElementById('board');
  const scoreElement = document.getElementById('score');
  const movesElement = document.getElementById('moves');
  const bestElement = document.getElementById('bestScore');
  const starsElement = document.getElementById('stars');
  const objectiveFill = document.getElementById('objectiveFill');
  const comboToast = document.getElementById('comboToast');
  const endOverlay = document.getElementById('endOverlay');
  const endTitle = document.getElementById('endTitle');
  const endText = document.getElementById('endText');
  const soundButton = document.getElementById('soundButton');

  let board = [];
  let cells = [];
  let selected = null;
  let score = 0;
  let PIECES = [];
  let TARGET_SCORE = 4000;
  let START_MOVES = 24;
  let moves = START_MOVES;
  let busy = false;
  let muted = false;
  let pointerStart = null;
  let audioContext = null;

  let best = 0;

  function randomPiece() {
    return PIECES[Math.floor(Math.random() * PIECES.length)];
  }

  function hasInitialMatch(index) {
    const piece = board[index];
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    if (col >= 2 && board[index - 1] === piece && board[index - 2] === piece) return true;
    if (row >= 2 && board[index - SIZE] === piece && board[index - SIZE * 2] === piece) return true;
    return false;
  }

  function makeBoard() {
    board = new Array(SIZE * SIZE).fill(null);
    boardElement.innerHTML = '';
    cells = [];

    for (let i = 0; i < board.length; i++) {
      let piece;
      do {
        piece = randomPiece();
        board[i] = piece;
      } while (hasInitialMatch(i));

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.index = i;
      const image = document.createElement('img');
      image.src = `assets/${piece}.png`;
      image.alt = '';
      image.draggable = false;
      cell.appendChild(image);
      cell.addEventListener('click', () => handleCellClick(i));
      cell.addEventListener('pointerdown', (event) => {
        pointerStart = { index: i, x: event.clientX, y: event.clientY };
      });
      cell.addEventListener('pointerup', (event) => handlePointerUp(event));
      boardElement.appendChild(cell);
      cells.push(cell);
    }
  }

  function renderPiece(index) {
    const image = cells[index].querySelector('img');
    image.src = `assets/${board[index]}.png`;
  }

  function handleCellClick(index) {
    if (busy || moves <= 0) return;
    if (selected === null) {
      selectCell(index);
      return;
    }
    if (selected === index) {
      clearSelection();
      return;
    }
    if (areAdjacent(selected, index)) {
      const first = selected;
      clearSelection();
      attemptSwap(first, index);
    } else {
      selectCell(index);
    }
  }

  function handlePointerUp(event) {
    if (!pointerStart || busy) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    const distance = Math.max(Math.abs(dx), Math.abs(dy));
    if (distance < 24) return;

    const index = pointerStart.index;
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    let target = index;
    if (Math.abs(dx) > Math.abs(dy)) target = dx > 0 ? index + 1 : index - 1;
    else target = dy > 0 ? index + SIZE : index - SIZE;

    if (target < 0 || target >= board.length) return;
    if (Math.abs(dx) > Math.abs(dy) && Math.floor(target / SIZE) !== row) return;
    if (Math.abs(dy) >= Math.abs(dx) && col !== target % SIZE) return;

    clearSelection();
    attemptSwap(index, target);
    pointerStart = null;
  }

  function selectCell(index) {
    selected = index;
    cells[index].classList.add('selected');
  }

  function clearSelection() {
    if (selected !== null) cells[selected].classList.remove('selected');
    selected = null;
  }

  function areAdjacent(a, b) {
    const rowA = Math.floor(a / SIZE);
    const colA = a % SIZE;
    const rowB = Math.floor(b / SIZE);
    const colB = b % SIZE;
    return Math.abs(rowA - rowB) + Math.abs(colA - colB) === 1;
  }

  function swap(a, b) {
    [board[a], board[b]] = [board[b], board[a]];
    renderPiece(a);
    renderPiece(b);
  }

  async function attemptSwap(a, b) {
    busy = true;
    swap(a, b);
    await wait(140);

    let matches = findMatches();
    if (matches.size === 0) {
      swap(a, b);
      busy = false;
      return;
    }

    moves -= 1;
    movesElement.textContent = moves;
    playTone(220, 0.06);

    let combo = 1;
    while (matches.size > 0) {
      await resolveMatches(matches, combo);
      await collapseAndRefill();
      combo += 1;
      matches = findMatches();
    }

    busy = false;
    updateScoreUI();

    if (score >= TARGET_SCORE) {
      finish(true);
    } else if (moves <= 0) {
      finish(false);
    }
  }

  function findMatches() {
    const matched = new Set();

    for (let row = 0; row < SIZE; row++) {
      let run = 1;
      for (let col = 1; col <= SIZE; col++) {
        const index = row * SIZE + col;
        const previous = row * SIZE + col - 1;
        if (col < SIZE && board[index] === board[previous]) {
          run += 1;
        } else {
          if (run >= 3) {
            for (let c = col - run; c < col; c++) matched.add(row * SIZE + c);
          }
          run = 1;
        }
      }
    }

    for (let col = 0; col < SIZE; col++) {
      let run = 1;
      for (let row = 1; row <= SIZE; row++) {
        const index = row * SIZE + col;
        const previous = (row - 1) * SIZE + col;
        if (row < SIZE && board[index] === board[previous]) {
          run += 1;
        } else {
          if (run >= 3) {
            for (let r = row - run; r < row; r++) matched.add(r * SIZE + col);
          }
          run = 1;
        }
      }
    }

    return matched;
  }

  async function resolveMatches(matches, combo) {
    matches.forEach(index => cells[index].classList.add('matching'));
    const gained = matches.size * 120 * combo;
    score += gained;

    if (combo > 1 || matches.size >= 4) {
      const words = ['SWEET!', 'COMBO x2!', 'AWESOME!', 'COMBO x3!', 'CRUSHED!'];
      comboToast.textContent = words[Math.min(words.length - 1, combo + (matches.size >= 5 ? 2 : 0))];
      comboToast.classList.remove('show');
      void comboToast.offsetWidth;
      comboToast.classList.add('show');
    }

    playTone(330 + combo * 55, 0.09);
    updateScoreUI();
    await wait(270);

    matches.forEach(index => {
      board[index] = null;
      cells[index].classList.remove('matching');
      cells[index].innerHTML = '';
    });
  }

  async function collapseAndRefill() {
    for (let col = 0; col < SIZE; col++) {
      const pieces = [];
      for (let row = SIZE - 1; row >= 0; row--) {
        const piece = board[row * SIZE + col];
        if (piece) pieces.push(piece);
      }
      for (let row = SIZE - 1; row >= 0; row--) {
        const piece = pieces[SIZE - 1 - row] || randomPiece();
        board[row * SIZE + col] = piece;
        const cell = cells[row * SIZE + col];
        cell.innerHTML = '';
        const image = document.createElement('img');
        image.src = `assets/${piece}.png`;
        image.alt = '';
        image.draggable = false;
        cell.appendChild(image);
        cell.classList.remove('drop');
        void cell.offsetWidth;
        cell.classList.add('drop');
      }
    }
    await wait(300);
  }

  function updateScoreUI() {
    scoreElement.textContent = score.toLocaleString();
    objectiveFill.style.width = `${Math.min(100, score / TARGET_SCORE * 100)}%`;

    const stars = score >= TARGET_SCORE ? 3 : score >= TARGET_SCORE * 0.7 ? 2 : score >= TARGET_SCORE * 0.4 ? 1 : 0;
    starsElement.textContent = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;

    if (score > best) {
      bestElement.textContent = score.toLocaleString();
    }
  }

  function finish(won) {
    const stars = won ? (score >= TARGET_SCORE * 2 ? 3 : score >= TARGET_SCORE * 1.4 ? 2 : 1) : 0;
    const levelKey = `headcrush_web_level_${currentLevel}`;
    const previousStars = Number(localStorage.getItem(`${levelKey}_stars`) || 0);
    localStorage.setItem(`${levelKey}_best`, String(Math.max(best, score)));
    localStorage.setItem('headcrush_web_best', String(Math.max(best, score)));

    if (won) {
      localStorage.setItem(`${levelKey}_stars`, String(Math.max(previousStars, stars)));
      if (currentLevel < 10) {
        const unlocked = Number(localStorage.getItem('headcrush_web_unlocked') || 1);
        localStorage.setItem('headcrush_web_unlocked', String(Math.max(unlocked, currentLevel + 1)));
      }
    }

    endTitle.textContent = won ? 'Level Complete' : 'Out of Moves';
    endText.textContent = won
      ? `You scored ${score.toLocaleString()} and earned ${stars} star${stars === 1 ? '' : 's'}!`
      : `You scored ${score.toLocaleString()}. Try again and reach ${TARGET_SCORE.toLocaleString()}!`;
    nextLevelButton.hidden = !won || currentLevel >= 10;
    endOverlay.hidden = false;
    buildLevelStrip();
  }

  function playTone(frequency, duration) {
    if (muted) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      gain.gain.setValueAtTime(0.05, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (_) {}
  }

  function wait(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
  }

  function syncBoardSize() {
    boardElement.style.height = `${boardElement.getBoundingClientRect().width}px`;
  }

  window.addEventListener('resize', syncBoardSize);
  if ('ResizeObserver' in window) {
    new ResizeObserver(syncBoardSize).observe(boardElement.parentElement);
  }

  function buildLevelStrip() {
    const unlocked = Number(localStorage.getItem('headcrush_web_unlocked') || 1);
    levelStrip.innerHTML = '';

    LEVELS.forEach((level, index) => {
      const levelNumber = index + 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `level-button${levelNumber === currentLevel ? ' active' : ''}${levelNumber > unlocked ? ' locked' : ''}`;
      button.innerHTML = `<small>${level.emoji}</small>${levelNumber}`;
      button.setAttribute('aria-label', `Level ${levelNumber}: ${level.name}${levelNumber > unlocked ? ', locked' : ''}`);
      button.addEventListener('click', () => {
        if (levelNumber <= unlocked) loadLevel(levelNumber);
      });
      levelStrip.appendChild(button);
    });
  }

  function loadLevel(levelNumber) {
    currentLevel = levelNumber;
    const level = LEVELS[levelNumber - 1];
    PIECES = level.pieces;
    TARGET_SCORE = level.target;
    START_MOVES = level.moves;
    document.body.dataset.world = String(levelNumber);
    document.documentElement.style.setProperty('--world-accent', level.accent);
    worldName.textContent = `${level.emoji} ${level.name}`;
    levelTitle.textContent = `Level ${levelNumber}`;

    const levelKey = `headcrush_web_level_${levelNumber}`;
    best = Number(localStorage.getItem(`${levelKey}_best`) || 0);
    bestElement.textContent = best.toLocaleString();

    const savedStars = Number(localStorage.getItem(`${levelKey}_stars`) || 0);
    starsElement.textContent = `${'★'.repeat(savedStars)}${'☆'.repeat(3 - savedStars)}`;

    history.replaceState(null, '', `?level=${levelNumber}`);
    restart();
    buildLevelStrip();
  }

  function restart() {
    selected = null;
    score = 0;
    moves = START_MOVES;
    busy = false;
    scoreElement.textContent = '0';
    movesElement.textContent = String(moves);
    objectiveFill.style.width = '0';
    endOverlay.hidden = true;
    nextLevelButton.hidden = true;
    makeBoard();
    requestAnimationFrame(syncBoardSize);
  }

  soundButton.addEventListener('click', () => {
    muted = !muted;
    soundButton.textContent = muted ? '🔇' : '🔊';
    soundButton.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
  });

  document.getElementById('restartButton').addEventListener('click', restart);
  nextLevelButton.addEventListener('click', () => {
    if (currentLevel < 10) loadLevel(currentLevel + 1);
  });
  document.getElementById('homeButton').addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  loadLevel(currentLevel);
})();

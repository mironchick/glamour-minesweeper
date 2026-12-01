"use strict";
// =========================================
// Glamour Minesweeper 🍓 - Логика (TypeScript)
// =========================================
const MODES = {
    basic: { rows: 16, cols: 16, mines: 40, name: 'Базовый гламур' },
    luxury: { rows: 16, cols: 30, mines: 99, name: 'Люксовый гламур' }
};
const ACHIEVEMENTS = [
    { id: 'first_win', name: 'Первая победа', desc: 'Выиграй первую игру', icon: '🎉' },
    { id: 'win_60', name: 'Быстрый гламур', desc: 'Победа за 60 секунд', icon: '⚡' },
    { id: 'win_45', name: 'Молниеносный', desc: 'Победа за 45 секунд', icon: '🌩️' },
    { id: 'win_30', name: 'Скоростной', desc: 'Победа за 30 секунд', icon: '💨' },
    { id: 'streak_5', name: 'Серия побед', desc: '5 побед подряд', icon: '🔥' },
    { id: 'streak_10', name: 'Неудержимая', desc: '10 побед подряд', icon: '💎' },
    { id: 'basic_complete', name: 'Базовый гламур', desc: 'Первая победа на базовом режиме', icon: '🍓' },
    { id: 'luxury_complete', name: 'Люксовый гламур', desc: 'Первая победа на люксовом режиме', icon: '💎' }
];
let currentMode = 'basic';
let ROWS = MODES[currentMode].rows;
let COLS = MODES[currentMode].cols;
let MINES_COUNT = MODES[currentMode].mines;
let autoOpenMode = loadAutoOpenSetting();
let currentTheme = loadThemeSetting();
let shakeMode = loadShakeSetting();
let autosaveMode = loadAutosaveSetting();
let xmasMode = loadXmasSetting();
let snakeMode = loadSnakeSetting();
// Новогодние смайлики
const FACES = {
    normal: { idle: '🙂', pressed: '😮', win: '😎', lose: '😵' },
    xmas: { idle: '🎅', pressed: '🥶', win: '🥳', lose: '😵‍💫' }
};
let lastResult = null;
function getFace(state) {
    return FACES[xmasMode ? 'xmas' : 'normal'][state];
}
let stats = loadStats();
let board = [];
let gameOver = false;
let firstClick = true;
let flagsPlaced = 0;
let timer = 0;
let timerInterval = null;
let gameStarted = false;
const gridElement = document.getElementById('grid');
const mineCounterElement = document.getElementById('mine-counter');
const timerElement = document.getElementById('timer');
const resetBtn = document.getElementById('reset-btn');
const resetIcon = resetBtn.querySelector('.reset-icon');
const diffButtons = document.querySelectorAll('.diff-btn');
const settingsBtn = document.getElementById('settings-btn');
const statsBtn = document.getElementById('stats-btn');
const xmasBtn = document.getElementById('xmas-btn');
const settingsModal = document.getElementById('settings-modal');
const statsModal = document.getElementById('stats-modal');
const settingsClose = document.getElementById('settings-close');
const statsClose = document.getElementById('stats-close');
const autoOpenRadios = document.querySelectorAll('input[name="auto-open"]');
const themeRadios = document.querySelectorAll('input[name="theme"]');
const shakeRadios = document.querySelectorAll('input[name="shake"]');
const autosaveRadios = document.querySelectorAll('input[name="autosave"]');
const snakeRadios = document.querySelectorAll('input[name="snake"]');
const clearStatsBtn = document.getElementById('clear-stats-btn');
const continueBtn = document.getElementById('continue-btn');
const recordTime = document.getElementById('record-time');
const achievementToast = document.getElementById('achievement-toast');
const toastAchievementName = document.getElementById('toast-achievement-name');
const bgInput = document.getElementById('bg-input');
const bgPreview = document.getElementById('bg-preview');
const clearBgBtn = document.getElementById('clear-bg-btn');
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiAnimationId = null;
let confettiPieces = [];
const snowCanvas = document.getElementById('snow-canvas');
const snowCtx = snowCanvas.getContext('2d');
let snowAnimationId = null;
let snowPieces = [];
const CONFETTI_COLORS = ['#ff69b4', '#ffb6c1', '#ff1493', '#ffc0cb', '#ffe4ec', '#fff'];
const XMAS_CONFETTI_COLORS = ['#ffffff', '#e0f7fa', '#ffd700', '#ff6b6b', '#a8e6cf', '#dfe9f3'];
// =========================================
// localStorage функции
// =========================================
function loadAutoOpenSetting() {
    const saved = localStorage.getItem('glamour-minesweeper-auto-open');
    return saved || 'double';
}
function saveAutoOpenSetting(mode) {
    localStorage.setItem('glamour-minesweeper-auto-open', mode);
}
function loadThemeSetting() {
    const saved = localStorage.getItem('glamour-minesweeper-theme');
    return saved || 'light';
}
function saveThemeSetting(theme) {
    localStorage.setItem('glamour-minesweeper-theme', theme);
}
function loadShakeSetting() {
    const saved = localStorage.getItem('glamour-minesweeper-shake');
    return saved || 'off';
}
function saveShakeSetting(mode) {
    localStorage.setItem('glamour-minesweeper-shake', mode);
}
function loadAutosaveSetting() {
    const saved = localStorage.getItem('glamour-minesweeper-autosave');
    return saved || 'on';
}
function saveAutosaveSetting(mode) {
    localStorage.setItem('glamour-minesweeper-autosave', mode);
}
function loadXmasSetting() {
    return localStorage.getItem('glamour-minesweeper-xmas') === 'on';
}
function saveXmasSetting(on) {
    localStorage.setItem('glamour-minesweeper-xmas', on ? 'on' : 'off');
}
function loadSnakeSetting() {
    return localStorage.getItem('glamour-minesweeper-snake') === 'on';
}
function saveSnakeSetting(on) {
    localStorage.setItem('glamour-minesweeper-snake', on ? 'on' : 'off');
}
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    }
    else {
        document.body.classList.remove('dark-theme');
    }
}
function triggerShake() {
    if (shakeMode !== 'on')
        return;
    const container = document.querySelector('.game-container');
    if (!container)
        return;
    container.classList.remove('shake');
    void container.offsetWidth;
    container.classList.add('shake');
    setTimeout(() => container.classList.remove('shake'), 500);
}
// 🐍 Змейка по контуру
function applySnake() {
    const container = document.querySelector('.game-container');
    if (!container)
        return;
    if (snakeMode) {
        container.classList.add('snake-active');
    }
    else {
        container.classList.remove('snake-active');
    }
}
// =========================================
// 🎄 Новогодний вайб
// =========================================
function applyXmas() {
    if (xmasMode) {
        document.body.classList.add('xmas');
        xmasBtn.classList.add('active');
        startSnow();
    }
    else {
        document.body.classList.remove('xmas');
        xmasBtn.classList.remove('active');
        stopSnow();
    }
    // Обновляем смайлик под новый вайб
    if (gameOver && lastResult) {
        resetIcon.textContent = getFace(lastResult);
    }
    else {
        resetIcon.textContent = getFace('idle');
    }
}
function setupSnowCanvas() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
}
function createSnow() {
    snowPieces = [];
    const count = Math.min(160, Math.floor(snowCanvas.width / 8));
    for (let i = 0; i < count; i++) {
        snowPieces.push({
            x: Math.random() * snowCanvas.width,
            y: Math.random() * snowCanvas.height,
            radius: Math.random() * 2.5 + 1,
            speedY: Math.random() * 1.2 + 0.4,
            speedX: Math.random() * 0.6 - 0.3,
            opacity: Math.random() * 0.6 + 0.3,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.03 + 0.01
        });
    }
}
function animateSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowPieces.forEach(p => {
        p.wobble += p.wobbleSpeed;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.wobble) * 0.5;
        if (p.y > snowCanvas.height + 5) {
            p.y = -5;
            p.x = Math.random() * snowCanvas.width;
        }
        if (p.x > snowCanvas.width + 5)
            p.x = -5;
        if (p.x < -5)
            p.x = snowCanvas.width + 5;
        snowCtx.beginPath();
        snowCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        snowCtx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        snowCtx.fill();
    });
    snowAnimationId = requestAnimationFrame(animateSnow);
}
function startSnow() {
    if (snowAnimationId)
        return;
    setupSnowCanvas();
    createSnow();
    animateSnow();
}
function stopSnow() {
    if (snowAnimationId) {
        cancelAnimationFrame(snowAnimationId);
        snowAnimationId = null;
    }
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowPieces = [];
}
// =========================================
// 🖼️ Кастомный фон поля
// =========================================
const BG_KEY = 'glamour-minesweeper-bg';
function loadBackground() {
    return localStorage.getItem(BG_KEY);
}
function applyBackground() {
    const dataUrl = loadBackground();
    if (dataUrl) {
        gridElement.style.backgroundImage = `url(${dataUrl})`;
        gridElement.classList.add('has-bg');
        bgPreview.src = dataUrl;
        bgPreview.style.display = 'block';
    }
    else {
        gridElement.style.backgroundImage = '';
        gridElement.classList.remove('has-bg');
        bgPreview.style.display = 'none';
    }
}
function clearBackground() {
    localStorage.removeItem(BG_KEY);
    applyBackground();
}
function handleBackgroundUpload(file) {
    const reader = new FileReader();
    reader.onload = () => {
        const img = new Image();
        img.onload = () => {
            const maxDim = 1280;
            let w = img.width;
            let h = img.height;
            if (Math.max(w, h) > maxDim) {
                const scale = maxDim / Math.max(w, h);
                w = Math.round(w * scale);
                h = Math.round(h * scale);
            }
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = c.toDataURL('image/jpeg', 0.82);
            try {
                localStorage.setItem(BG_KEY, dataUrl);
                applyBackground();
            }
            catch {
                alert('Картинка слишком большая для сохранения. Попробуй файл поменьше.');
            }
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}
// =========================================
// Статистика
// =========================================
function loadStats() {
    const saved = localStorage.getItem('glamour-minesweeper-stats');
    if (saved) {
        try {
            return JSON.parse(saved);
        }
        catch {
            // ignore
        }
    }
    return {
        totalGames: 0,
        wins: 0,
        currentStreak: 0,
        bestStreak: 0,
        bestTimes: { basic: null, luxury: null },
        achievements: []
    };
}
function saveStats() {
    localStorage.setItem('glamour-minesweeper-stats', JSON.stringify(stats));
}
function loadRecord() {
    return stats.bestTimes[currentMode];
}
function saveRecord(time) {
    if (stats.bestTimes[currentMode] === null || time < stats.bestTimes[currentMode]) {
        stats.bestTimes[currentMode] = time;
        saveStats();
    }
}
function updateRecordDisplay() {
    const record = loadRecord();
    if (record !== null) {
        recordTime.textContent = formatTime(record);
    }
    else {
        recordTime.textContent = '---';
    }
}
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
function formatNumber(num) {
    return num.toString().padStart(3, '0');
}
// =========================================
// Достижения
// =========================================
function checkAchievements() {
    const newAchievements = [];
    const checks = [
        ['first_win', stats.wins >= 1],
        ['win_60', stats.wins > 0 && stats.bestTimes[currentMode] !== null && stats.bestTimes[currentMode] <= 60],
        ['win_45', stats.wins > 0 && stats.bestTimes[currentMode] !== null && stats.bestTimes[currentMode] <= 45],
        ['win_30', stats.wins > 0 && stats.bestTimes[currentMode] !== null && stats.bestTimes[currentMode] <= 30],
        ['streak_5', stats.bestStreak >= 5],
        ['streak_10', stats.bestStreak >= 10],
        ['basic_complete', stats.bestTimes.basic !== null],
        ['luxury_complete', stats.bestTimes.luxury !== null]
    ];
    for (const [id, condition] of checks) {
        if (condition && !stats.achievements.includes(id)) {
            stats.achievements.push(id);
            newAchievements.push(id);
        }
    }
    if (newAchievements.length > 0) {
        saveStats();
    }
    return newAchievements;
}
function showAchievementToast(achievementId) {
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!achievement)
        return;
    toastAchievementName.textContent = `${achievement.icon} ${achievement.name}`;
    achievementToast.classList.add('show');
    setTimeout(() => {
        achievementToast.classList.remove('show');
    }, 3000);
}
function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    if (!grid)
        return;
    grid.innerHTML = '';
    ACHIEVEMENTS.forEach(achievement => {
        const unlocked = stats.achievements.includes(achievement.id);
        const item = document.createElement('div');
        item.className = `achievement-item ${unlocked ? 'unlocked' : 'locked'}`;
        item.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            </div>
        `;
        grid.appendChild(item);
    });
    const countEl = document.getElementById('achievements-count');
    if (countEl)
        countEl.textContent = stats.achievements.length.toString();
}
function updateStatsDisplay() {
    document.getElementById('stat-total').textContent = stats.totalGames.toString();
    document.getElementById('stat-wins').textContent = stats.wins.toString();
    const percent = stats.totalGames > 0 ? Math.round((stats.wins / stats.totalGames) * 100) : 0;
    document.getElementById('stat-percent').textContent = `${percent}%`;
    document.getElementById('stat-streak').textContent = stats.currentStreak.toString();
    document.getElementById('stat-best-streak').textContent = stats.bestStreak.toString();
    document.getElementById('stat-best-basic').textContent = stats.bestTimes.basic !== null ? formatTime(stats.bestTimes.basic) : '---';
    document.getElementById('stat-best-luxury').textContent = stats.bestTimes.luxury !== null ? formatTime(stats.bestTimes.luxury) : '---';
    renderAchievements();
}
const SAVE_KEY = 'glamour-minesweeper-save';
function saveGameState() {
    if (autosaveMode !== 'on' || !gameStarted)
        return;
    const state = {
        mode: currentMode,
        timer,
        gameOver,
        gameStarted,
        firstClick,
        flagsPlaced,
        board: board.flat().map(cell => ({
            isMine: cell.isMine,
            isRevealed: cell.isRevealed,
            isFlagged: cell.isFlagged,
            neighborMines: cell.neighborMines
        }))
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}
function loadGameState() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved)
        return null;
    try {
        return JSON.parse(saved);
    }
    catch {
        return null;
    }
}
function clearSave() {
    localStorage.removeItem(SAVE_KEY);
    continueBtn.style.display = 'none';
}
function bindCellEvents(cell) {
    cell.element.addEventListener('click', () => handleLeftClick(cell));
    cell.element.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        handleRightClick(cell);
    });
    if (autoOpenMode === 'double') {
        cell.element.addEventListener('dblclick', () => handleDoubleClick(cell));
    }
    cell.element.addEventListener('mousedown', () => {
        if (!gameOver && !cell.isRevealed && !cell.isFlagged) {
            resetIcon.textContent = getFace('pressed');
        }
    });
    cell.element.addEventListener('mouseup', () => {
        if (!gameOver)
            resetIcon.textContent = getFace('idle');
    });
}
function restoreGameState(state) {
    currentMode = state.mode;
    ROWS = MODES[currentMode].rows;
    COLS = MODES[currentMode].cols;
    MINES_COUNT = MODES[currentMode].mines;
    timer = state.timer;
    gameOver = state.gameOver;
    gameStarted = state.gameStarted;
    firstClick = state.firstClick;
    flagsPlaced = state.flagsPlaced;
    diffButtons.forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`.diff-btn[data-mode="${currentMode}"]`);
    if (activeBtn)
        activeBtn.classList.add('active');
    gridElement.style.gridTemplateColumns = `repeat(${COLS}, 32px)`;
    gridElement.style.gridTemplateRows = `repeat(${ROWS}, 32px)`;
    gridElement.innerHTML = '';
    board = [];
    for (let r = 0; r < ROWS; r++) {
        const row = [];
        for (let c = 0; c < COLS; c++) {
            const idx = r * COLS + c;
            const cellData = state.board[idx];
            const cell = {
                row: r,
                col: c,
                isMine: cellData.isMine,
                isRevealed: cellData.isRevealed,
                isFlagged: cellData.isFlagged,
                neighborMines: cellData.neighborMines,
                element: document.createElement('div')
            };
            cell.element.classList.add('cell');
            if (cell.isRevealed) {
                cell.element.classList.add('revealed');
                if (cell.neighborMines > 0) {
                    cell.element.textContent = cell.neighborMines.toString();
                    cell.element.dataset.number = cell.neighborMines.toString();
                }
            }
            if (cell.isFlagged) {
                cell.element.classList.add('flagged');
            }
            bindCellEvents(cell);
            gridElement.appendChild(cell.element);
            row.push(cell);
        }
        board.push(row);
    }
    mineCounterElement.textContent = formatNumber(MINES_COUNT - flagsPlaced);
    timerElement.textContent = formatNumber(timer);
    updateRecordDisplay();
    applyTheme(currentTheme);
    applyXmas();
    applySnake();
    applyBackground();
    if (gameOver) {
        if (timerInterval)
            clearInterval(timerInterval);
        timerInterval = null;
    }
    else if (gameStarted && !firstClick) {
        startTimer();
    }
    continueBtn.style.display = 'none';
}
function checkContinueButton() {
    const save = loadGameState();
    if (save && save.gameStarted && !save.gameOver) {
        continueBtn.style.display = 'block';
    }
    else {
        continueBtn.style.display = 'none';
    }
}
// =========================================
// Инициализация игры
// =========================================
function initGame(clearSaveFlag = true) {
    board = [];
    gameOver = false;
    firstClick = true;
    flagsPlaced = 0;
    timer = 0;
    gameStarted = false;
    lastResult = null;
    if (timerInterval)
        clearInterval(timerInterval);
    timerInterval = null;
    stopConfetti();
    document.getElementById('win-overlay')?.classList.remove('show');
    document.getElementById('lose-overlay')?.classList.remove('show');
    gridElement.style.gridTemplateColumns = `repeat(${COLS}, 32px)`;
    gridElement.style.gridTemplateRows = `repeat(${ROWS}, 32px)`;
    gridElement.innerHTML = '';
    mineCounterElement.textContent = formatNumber(MINES_COUNT);
    timerElement.textContent = '000';
    resetIcon.textContent = getFace('idle');
    document.querySelector('.game-container')?.classList.remove('game-over', 'game-won', 'shake');
    updateRecordDisplay();
    applyTheme(currentTheme);
    applyXmas();
    applySnake();
    applyBackground();
    if (clearSaveFlag) {
        clearSave();
    }
    for (let r = 0; r < ROWS; r++) {
        const row = [];
        for (let c = 0; c < COLS; c++) {
            const cell = {
                row: r,
                col: c,
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0,
                element: document.createElement('div')
            };
            cell.element.classList.add('cell');
            cell.element.dataset.row = r.toString();
            cell.element.dataset.col = c.toString();
            bindCellEvents(cell);
            gridElement.appendChild(cell.element);
            row.push(cell);
        }
        board.push(row);
    }
}
// =========================================
// Логика игры
// =========================================
function placeMines(safeRow, safeCol) {
    let minesPlaced = 0;
    while (minesPlaced < MINES_COUNT) {
        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);
        if (!board[r][c].isMine && (Math.abs(r - safeRow) > 1 || Math.abs(c - safeCol) > 1)) {
            board[r][c].isMine = true;
            minesPlaced++;
        }
    }
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!board[r][c].isMine) {
                board[r][c].neighborMines = countNeighborMines(r, c);
            }
        }
    }
}
function countNeighborMines(r, c) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const nr = r + i;
            const nc = c + j;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].isMine) {
                count++;
            }
        }
    }
    return count;
}
function handleLeftClick(cell) {
    if (autoOpenMode === 'single' && cell.isRevealed && cell.neighborMines > 0) {
        autoOpenNeighbors(cell);
        return;
    }
    if (gameOver || cell.isRevealed || cell.isFlagged)
        return;
    if (firstClick) {
        firstClick = false;
        placeMines(cell.row, cell.col);
        startTimer();
    }
    gameStarted = true;
    if (cell.isMine) {
        stats.totalGames++;
        stats.currentStreak = 0;
        saveStats();
        triggerGameOver(false);
        return;
    }
    revealCell(cell);
    saveGameState();
    checkWin();
}
function revealCell(cell) {
    if (cell.isRevealed || cell.isFlagged)
        return;
    cell.isRevealed = true;
    cell.element.classList.add('revealed');
    if (cell.neighborMines > 0) {
        cell.element.textContent = cell.neighborMines.toString();
        cell.element.dataset.number = cell.neighborMines.toString();
    }
    else {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const nr = cell.row + i;
                const nc = cell.col + j;
                if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                    revealCell(board[nr][nc]);
                }
            }
        }
    }
}
function handleRightClick(cell) {
    if (gameOver || cell.isRevealed)
        return;
    if (!gameStarted) {
        gameStarted = true;
    }
    cell.isFlagged = !cell.isFlagged;
    cell.element.classList.toggle('flagged', cell.isFlagged);
    flagsPlaced += cell.isFlagged ? 1 : -1;
    mineCounterElement.textContent = formatNumber(MINES_COUNT - flagsPlaced);
    saveGameState();
}
function handleDoubleClick(cell) {
    if (gameOver || !cell.isRevealed || cell.neighborMines === 0)
        return;
    autoOpenNeighbors(cell);
}
function autoOpenNeighbors(cell) {
    if (!cell.isRevealed || cell.neighborMines === 0)
        return;
    let flagCount = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const nr = cell.row + i;
            const nc = cell.col + j;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].isFlagged) {
                flagCount++;
            }
        }
    }
    if (flagCount === cell.neighborMines) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const nr = cell.row + i;
                const nc = cell.col + j;
                if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                    const neighbor = board[nr][nc];
                    if (!neighbor.isRevealed && !neighbor.isFlagged) {
                        if (neighbor.isMine) {
                            stats.totalGames++;
                            stats.currentStreak = 0;
                            saveStats();
                            triggerGameOver(false);
                            return;
                        }
                        revealCell(neighbor);
                    }
                }
            }
        }
        saveGameState();
        checkWin();
    }
}
function startTimer() {
    if (timerInterval)
        return;
    timerInterval = window.setInterval(() => {
        timer++;
        if (timer > 999)
            timer = 999;
        timerElement.textContent = formatNumber(timer);
    }, 1000);
}
// =========================================
// Конфетти и оверлеи
// =========================================
function setupConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
function createConfetti() {
    confettiPieces = [];
    const colors = xmasMode ? XMAS_CONFETTI_COLORS : CONFETTI_COLORS;
    for (let i = 0; i < 150; i++) {
        confettiPieces.push({
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * confettiCanvas.height - confettiCanvas.height,
            width: Math.random() * 10 + 5,
            height: Math.random() * 6 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5
        });
    }
}
function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces.forEach(piece => {
        confettiCtx.save();
        confettiCtx.translate(piece.x, piece.y);
        confettiCtx.rotate((piece.rotation * Math.PI) / 180);
        confettiCtx.fillStyle = piece.color;
        confettiCtx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        confettiCtx.restore();
        piece.y += piece.speedY;
        piece.x += piece.speedX;
        piece.rotation += piece.rotationSpeed;
        if (piece.y > confettiCanvas.height) {
            piece.y = -10;
            piece.x = Math.random() * confettiCanvas.width;
        }
    });
    confettiAnimationId = requestAnimationFrame(animateConfetti);
}
function startConfetti() {
    setupConfettiCanvas();
    createConfetti();
    animateConfetti();
}
function stopConfetti() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
        confettiAnimationId = null;
    }
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = [];
}
function showOverlay(type) {
    const overlay = document.getElementById(`${type}-overlay`);
    overlay.classList.add('show');
    if (type === 'win') {
        startConfetti();
    }
    setTimeout(() => {
        overlay.classList.remove('show');
        if (type === 'win') {
            setTimeout(stopConfetti, 150);
        }
    }, 2000);
}
// =========================================
// Конец игры
// =========================================
function triggerGameOver(isWin) {
    gameOver = true;
    if (timerInterval)
        clearInterval(timerInterval);
    timerInterval = null;
    const container = document.querySelector('.game-container');
    if (isWin) {
        stats.wins++;
        stats.currentStreak++;
        if (stats.currentStreak > stats.bestStreak) {
            stats.bestStreak = stats.currentStreak;
        }
        saveRecord(timer);
        saveStats();
        lastResult = 'win';
        resetIcon.textContent = getFace('win');
        container?.classList.add('game-won');
        board.flat().forEach(cell => {
            if (cell.isMine && !cell.isFlagged) {
                cell.element.classList.add('flagged');
            }
        });
        const newAchievements = checkAchievements();
        newAchievements.forEach(id => showAchievementToast(id));
        showOverlay('win');
    }
    else {
        lastResult = 'lose';
        resetIcon.textContent = getFace('lose');
        container?.classList.add('game-over');
        triggerShake();
        board.flat().forEach(cell => {
            if (cell.isMine) {
                cell.element.classList.add('revealed', 'mine');
            }
            else if (cell.isFlagged) {
                cell.element.style.color = 'red';
            }
        });
        showOverlay('lose');
    }
    clearSave();
    updateRecordDisplay();
}
function checkWin() {
    let revealedCount = 0;
    board.flat().forEach(cell => {
        if (cell.isRevealed)
            revealedCount++;
    });
    if (revealedCount === (ROWS * COLS) - MINES_COUNT) {
        triggerGameOver(true);
    }
}
// =========================================
// Обработчики событий
// =========================================
diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        if (mode === currentMode)
            return;
        diffButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = mode;
        ROWS = MODES[mode].rows;
        COLS = MODES[mode].cols;
        MINES_COUNT = MODES[mode].mines;
        initGame();
    });
});
settingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('show');
    const currentRadio = document.querySelector(`input[name="auto-open"][value="${autoOpenMode}"]`);
    if (currentRadio)
        currentRadio.checked = true;
    const currentThemeRadio = document.querySelector(`input[name="theme"][value="${currentTheme}"]`);
    if (currentThemeRadio)
        currentThemeRadio.checked = true;
    const currentShakeRadio = document.querySelector(`input[name="shake"][value="${shakeMode}"]`);
    if (currentShakeRadio)
        currentShakeRadio.checked = true;
    const currentAutosaveRadio = document.querySelector(`input[name="autosave"][value="${autosaveMode}"]`);
    if (currentAutosaveRadio)
        currentAutosaveRadio.checked = true;
    const currentSnakeRadio = document.querySelector(`input[name="snake"][value="${snakeMode ? 'on' : 'off'}"]`);
    if (currentSnakeRadio)
        currentSnakeRadio.checked = true;
});
settingsClose.addEventListener('click', () => {
    settingsModal.classList.remove('show');
});
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal)
        settingsModal.classList.remove('show');
});
statsBtn.addEventListener('click', () => {
    updateStatsDisplay();
    statsModal.classList.add('show');
});
statsClose.addEventListener('click', () => {
    statsModal.classList.remove('show');
});
statsModal.addEventListener('click', (e) => {
    if (e.target === statsModal)
        statsModal.classList.remove('show');
});
xmasBtn.addEventListener('click', () => {
    xmasMode = !xmasMode;
    saveXmasSetting(xmasMode);
    applyXmas();
});
snakeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const target = e.target;
        snakeMode = target.value === 'on';
        saveSnakeSetting(snakeMode);
        applySnake();
    });
});
autoOpenRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const target = e.target;
        autoOpenMode = target.value;
        saveAutoOpenSetting(autoOpenMode);
        initGame();
    });
});
themeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const target = e.target;
        currentTheme = target.value;
        saveThemeSetting(currentTheme);
        applyTheme(currentTheme);
    });
});
shakeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const target = e.target;
        shakeMode = target.value;
        saveShakeSetting(shakeMode);
    });
});
autosaveRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const target = e.target;
        autosaveMode = target.value;
        saveAutosaveSetting(autosaveMode);
        if (autosaveMode === 'off') {
            clearSave();
        }
    });
});
bgInput.addEventListener('change', (e) => {
    const target = e.target;
    const file = target.files?.[0];
    if (file) {
        handleBackgroundUpload(file);
    }
});
clearBgBtn.addEventListener('click', () => {
    clearBackground();
    bgInput.value = '';
});
clearStatsBtn.addEventListener('click', () => {
    if (confirm('Точно очистить всю статистику и достижения? Это действие нельзя отменить.')) {
        stats = {
            totalGames: 0,
            wins: 0,
            currentStreak: 0,
            bestStreak: 0,
            bestTimes: { basic: null, luxury: null },
            achievements: []
        };
        saveStats();
        updateRecordDisplay();
        settingsModal.classList.remove('show');
    }
});
continueBtn.addEventListener('click', () => {
    const save = loadGameState();
    if (save) {
        restoreGameState(save);
    }
});
resetBtn.addEventListener('click', () => initGame(true));
window.addEventListener('resize', () => {
    if (confettiAnimationId)
        setupConfettiCanvas();
    if (snowAnimationId) {
        setupSnowCanvas();
        createSnow();
    }
});
// =========================================
// Запуск
// =========================================
applyTheme(currentTheme);
applyXmas();
applySnake();
checkContinueButton();
const savedState = loadGameState();
if (savedState && savedState.gameStarted && !savedState.gameOver) {
    continueBtn.style.display = 'block';
    initGame(false);
}
else {
    initGame(false);
}

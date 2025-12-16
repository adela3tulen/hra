// Game State
const state = {
    hp: 100,
    startTime: null,
    totalTimeElapsed: 0,
    timerInterval: null,
    roundTimerInterval: null,
    roundTimeLeft: 15,
    isRoundActive: false,
    playerColor: { r: 0, g: 0, b: 0 },
    targetColor: { r: 0, g: 0, b: 0 },
    roundCount: 0
};

// Config
const ROUND_DURATION = 20;
const DAMAGE_MULTIPLIER = 0.15; // Decreased from 0.3 for less damage

// DOM Elements
const hpBar = document.getElementById('hpBar');
const globalTimerEl = document.getElementById('globalTimer');
const roundTimerEl = document.getElementById('roundTimer');
const targetPanel = document.getElementById('targetPanel'); // For bg color
const targetDisplay = document.getElementById('targetColorDisplay');
const playerCircle = document.getElementById('playerCircle');
const mainDisplay = document.getElementById('mainDisplay');
const actionBtn = document.getElementById('actionBtn');
const valR = document.getElementById('valR');
const valG = document.getElementById('valG');
const valB = document.getElementById('valB');
const modal = document.getElementById('gameOverModal');
const finalTimeDisplay = document.getElementById('finalTimeDisplay');

// Initialize
function init() {
    updatePlayerColor();
    actionBtn.onclick = handleActionButton;
}

// Logic
function handleActionButton() {
    if (!state.startTime) {
        // First start
        state.startTime = Date.now();
        startGlobalTimer();
        startRound();
        actionBtn.textContent = "HRA BĚŽÍ...";
        actionBtn.disabled = true;
    } else if (!state.isRoundActive) {
        // Next round
        resetRound();
        startRound();
        actionBtn.textContent = "HRA BĚŽÍ...";
        actionBtn.disabled = true;

        // Resume global timer
        state.startTime = Date.now() - state.totalTimeElapsed;
        startGlobalTimer();
    }
}

function startGlobalTimer() {
    state.timerInterval = setInterval(() => {
        const now = Date.now();
        state.totalTimeElapsed = now - state.startTime;
        globalTimerEl.textContent = formatTime(state.totalTimeElapsed);
    }, 100);
}

function stopGlobalTimer() {
    clearInterval(state.timerInterval);
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${pad(minutes)}:${pad(seconds)}`;
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

function startRound() {
    state.isRoundActive = true;
    state.roundTimeLeft = ROUND_DURATION;

    // Generate new target color
    state.targetColor = {
        r: Math.floor(Math.random() * 256),
        g: Math.floor(Math.random() * 256),
        b: Math.floor(Math.random() * 256)
    };

    // Show target color in the top-right panel
    targetDisplay.style.backgroundColor = `rgb(${state.targetColor.r}, ${state.targetColor.g}, ${state.targetColor.b})`;
    // Reset main bg
    mainDisplay.style.backgroundColor = '#222';

    updateRoundTimerDisplay();

    state.roundTimerInterval = setInterval(() => {
        state.roundTimeLeft--;
        updateRoundTimerDisplay();

        if (state.roundTimeLeft <= 0) {
            endRound();
        }
    }, 1000);
}

function updateRoundTimerDisplay() {
    roundTimerEl.textContent = state.roundTimeLeft;
    if (state.roundTimeLeft <= 5) {
        roundTimerEl.style.color = '#ff4444';
    } else {
        roundTimerEl.style.color = 'white';
    }
}

function endRound() {
    clearInterval(state.roundTimerInterval);
    state.isRoundActive = false;
    stopGlobalTimer();

    // Reveal comparison
    mainDisplay.style.backgroundColor = `rgb(${state.targetColor.r}, ${state.targetColor.g}, ${state.targetColor.b})`;

    // Calculate difference
    const diff = calculateColorDifference(state.playerColor, state.targetColor);
    const damage = Math.floor(diff * DAMAGE_MULTIPLIER);

    takeDamage(damage);

    if (state.hp > 0) {
        actionBtn.textContent = "DALŠÍ BARVA";
        actionBtn.disabled = false;
        // Optional: you might want to force reset here visually or wait until they click 'start'
        // But the user asked for "reset every round", which implies when the new round starts.
        // The resetRound() is called in handleActionButton(), so that covers it.
    }
}

function calculateColorDifference(c1, c2) {
    // Euclidean distance in RGB space
    const rDiff = c1.r - c2.r;
    const gDiff = c1.g - c2.g;
    const bDiff = c1.b - c2.b;
    return Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
}

function takeDamage(amount) {
    state.hp = Math.max(0, state.hp - amount);
    updateHPUI();

    if (state.hp <= 0) {
        gameOver();
    }
}

function updateHPUI() {
    hpBar.style.width = `${state.hp}%`;
    if (state.hp < 30) {
        hpBar.style.background = '#ff0000';
    } else if (state.hp < 60) {
        hpBar.style.background = 'linear-gradient(90deg, #ff4444, #ffaa00)';
    }
}

function resetRound() {
    state.playerColor = { r: 0, g: 0, b: 0 };
    updatePlayerColor();
}

function gameOver() {
    modal.style.display = 'flex';
    finalTimeDisplay.textContent = formatTime(state.totalTimeElapsed);
}

// User Input
window.adjustColor = function (channel, amount) {
    // Only allow adjustment if round is active
    // "dole se který měníš šipkama jak moc tý barvy potřebuješ"
    // Ideally we should adhere to rounds, but user might want to prepare? 
    // Requirements say: "dokud nezmáčkneš tlačítko pro novou barvu" -> timer stops.
    // So yes, you can technically change color constantly? 
    // Let's strictly follow the gameplay loop:
    // Round starts -> You match -> Timer ends -> Damage -> Wait for Next Round.

    // Actually, usually in these games you can fiddle whenever, but 
    // it only matters during the round or before the round?
    // Let's allow valid input always, but it only "counts" when round ends.

    state.playerColor[channel] = clamp(state.playerColor[channel] + amount, 0, 255);
    updatePlayerColor();
};

function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

function updatePlayerColor() {
    valR.textContent = state.playerColor.r;
    valG.textContent = state.playerColor.g;
    valB.textContent = state.playerColor.b;
    playerCircle.style.backgroundColor = `rgb(${state.playerColor.r}, ${state.playerColor.g}, ${state.playerColor.b})`;
}

init();

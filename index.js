const coin = document.getElementById('coin');
const flipBtn = document.getElementById('flip-button');
const resetBtn = document.getElementById('reset-button');
const headsEl = document.getElementById('heads-count');
const tailsEl = document.getElementById('tails-count');
const totalEl = document.getElementById('total-count');
const streakEl = document.getElementById('streak-count');
const headsBar = document.getElementById('heads-bar');
const tailsBar = document.getElementById('tails-bar');
const headsPct = document.getElementById('heads-pct');
const tailsPct = document.getElementById('tails-pct');
const resultEl = document.getElementById('result');
const historyList = document.getElementById('history-list');
const historyCount = document.getElementById('history-count');

let heads = 0;
let tails = 0;
let currentStreak = 0;
let bestStreak = 0;
let lastResult = null;
let flipping = false;
const history = [];

function fairCoin() {
    if (heads + tails < 4) return Math.random() < 0.5;
    const total = heads + tails;
    const headsRatio = heads / total;
    const bias = (headsRatio - 0.5) * 0.4;
    return Math.random() < 0.5 - bias;
}

function flip() {
    if (flipping) return;
    flipping = true;
    flipBtn.disabled = true;

    const isHeads = fairCoin();

    coin.classList.remove('flip-h', 'flip-t');
    void coin.offsetWidth;
    coin.classList.add(isHeads ? 'flip-h' : 'flip-t');

    setTimeout(() => {
        if (isHeads) {
            heads++;
            currentStreak = lastResult === 'heads' ? currentStreak + 1 : 1;
            lastResult = 'heads';
            resultEl.textContent = 'Heads!';
            resultEl.style.color = '#f472b6';
        } else {
            tails++;
            currentStreak = lastResult === 'tails' ? currentStreak + 1 : 1;
            lastResult = 'tails';
            resultEl.textContent = 'Tails!';
            resultEl.style.color = '#60a5fa';
        }

        bestStreak = Math.max(bestStreak, currentStreak);

        updateStats();
        addHistory(isHeads);
        spawnConfetti(isHeads);
        playClink();

        resultEl.classList.remove('pop');
        void resultEl.offsetWidth;
        resultEl.classList.add('pop');

        flipping = false;
        flipBtn.disabled = false;
    }, 2000);
}

function updateStats() {
    const total = heads + tails;
    totalEl.textContent = total;
    headsEl.textContent = heads;
    tailsEl.textContent = tails;
    streakEl.textContent = bestStreak;

    const hp = total === 0 ? 50 : Math.round((heads / total) * 100);
    const tp = 100 - hp;

    headsPct.textContent = hp + '%';
    tailsPct.textContent = tp + '%';
    headsBar.style.width = hp + '%';
    tailsBar.style.width = tp + '%';
}

function addHistory(isHeads) {
    history.unshift(isHeads);
    if (history.length > 30) history.pop();

    historyCount.textContent = history.length + ' flip' + (history.length !== 1 ? 's' : '');

    historyList.innerHTML = history.map((h, i) => {
        const label = h ? 'H' : 'T';
        const cls = h ? 'h' : 't';
        return `<span class="history-item ${cls}" style="animation-delay:${i * 0.04}s">${label}</span>`;
    }).join('');
}

function spawnConfetti(isHeads) {
    const colors = isHeads
        ? ['#f472b6', '#fb7185', '#fbbf24', '#f43f5e', '#fcd34d', '#e879f9']
        : ['#60a5fa', '#2dd4bf', '#c0c0c0', '#34d399', '#22d3ee', '#a78bfa'];

    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    document.body.appendChild(layer);

    for (let i = 0; i < 50; i++) {
        const bit = document.createElement('div');
        bit.className = 'confetti-bit';
        const size = 4 + Math.random() * 8;
        bit.style.width = size + 'px';
        bit.style.height = size + 'px';
        bit.style.background = colors[Math.floor(Math.random() * colors.length)];
        bit.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        bit.style.setProperty('--dx', (Math.random() - 0.5) * 500 + 'px');
        bit.style.setProperty('--dy', (Math.random() - 0.5) * 500 + 'px');
        bit.style.setProperty('--dr', Math.random() * 1080 + 'deg');
        bit.style.animationDuration = (0.8 + Math.random() * 1.2) + 's';
        bit.style.animationDelay = Math.random() * 0.25 + 's';
        layer.appendChild(bit);
    }

    setTimeout(() => layer.remove(), 2500);
}

function playClink() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();

        const t = ctx.currentTime;

        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.frequency.value = 880;
        osc1.type = 'sine';
        gain1.gain.setValueAtTime(0.25, t);
        gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc1.start(t);
        osc1.stop(t + 0.15);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1320;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.12, t);
        gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc2.start(t);
        osc2.stop(t + 0.1);

        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.frequency.value = 587;
        osc3.type = 'triangle';
        gain3.gain.setValueAtTime(0.08, t + 0.02);
        gain3.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc3.start(t + 0.02);
        osc3.stop(t + 0.2);
    } catch (_) {}
}

function resetGame() {
    if (flipping) return;
    coin.classList.remove('flip-h', 'flip-t');
    heads = 0;
    tails = 0;
    currentStreak = 0;
    bestStreak = 0;
    lastResult = null;
    history.length = 0;
    resultEl.textContent = 'Press Flip to start';
    resultEl.style.color = '';
    historyList.innerHTML = '<span class="history-empty">No flips yet</span>';
    historyCount.textContent = '0 flips';
    updateStats();
}

flipBtn.addEventListener('click', flip);
resetBtn.addEventListener('click', resetGame);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !flipping) {
        e.preventDefault();
        flip();
    }
});

updateStats();

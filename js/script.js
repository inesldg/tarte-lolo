// =====================================================
// ÉTAT GLOBAL
// =====================================================
const NB_SEGMENTS = 6;

let micStream = null;
let audioCtx = null;
let analyser = null;
let micDataBuf = null;
let micPreviewRaf = null;

let state = {
    running: false,
    temp: 20,
    tilt: 0,
    tiltLisse: 0,
    timeLeft: 60,
    lastTick: 0,
    volume: 0,
    rotation: 0,
    gyroActif: false,
    segments: new Array(NB_SEGMENTS).fill(0),
    spikeActive: false,
    spikeDuration: 0,
    spikeTimer: 5 + Math.random() * 7,
    perteEnCours: false,
    vitesseDroite: 1,
    vitesseGauche: 1,
    timerVitesse: 0,
    touchLeft: false,
    touchRight: false,
};

// =====================================================
// CANVAS
// =====================================================
const canvas = document.getElementById("cv");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    if (document.getElementById('screenGame').style.display === 'none') return;

    const W = Math.min(window.innerWidth, 380);

    // 🔥 FORCER un carré parfait
    const H = W;

    cv.width = W;
    cv.height = H;
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('resize', resizeCanvas);

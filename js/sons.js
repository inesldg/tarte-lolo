// =====================================================
// SONS
// =====================================================
function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function jouerSon(frequence, type, duree, volume = 0.3) {
    try {
        const ac = getAudioCtx(); const osc = ac.createOscillator(); const gain = ac.createGain();
        osc.connect(gain); gain.connect(ac.destination);
        osc.type = type; osc.frequency.value = frequence;
        gain.gain.setValueAtTime(volume, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duree);
        osc.start(); osc.stop(ac.currentTime + duree);
    } catch (e) { }
}

function sonVictoire() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => jouerSon(f, 'sine', 0.3), i * 110)); }
function sonSOS() { [0, 200, 400].forEach(d => setTimeout(() => jouerSon(280, 'sawtooth', 0.15, 0.5), d)); }
function sonGresille() { jouerSon(160 + Math.random() * 50, 'sawtooth', 0.1, 0.12); }

// =====================================================
// MICRO — inchangé
// =====================================================
async function demanderMicro() {
    const btn = document.getElementById('btnMicPerm');
    const status = document.getElementById('micStatus');
    btn.disabled = true;
    status.className = 'mic-status';
    status.textContent = '⏳ Demande en cours...';
    try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioCtx.createMediaStreamSource(micStream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        micDataBuf = new Uint8Array(analyser.frequencyBinCount);
        status.className = 'mic-status ok';
        status.textContent = '✅ Micro activé ! Parle pour tester.';
        btn.style.display = 'none';
        document.getElementById('micLevelWrap').style.display = 'flex';
        lancerPreviewMicro();
        document.getElementById('btnDemarrer').disabled = false;
    } catch (err) {
        btn.disabled = false;
        status.className = 'mic-status err';
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
            status.textContent = '❌ Permission refusée.\nVérifie les réglages de ton navigateur.';
        else if (err.name === 'NotFoundError')
            status.textContent = '❌ Aucun micro détecté.';
        else
            status.textContent = '❌ Erreur : ' + err.message;
    }
}

function lancerPreviewMicro() {
    if (micPreviewRaf) cancelAnimationFrame(micPreviewRaf);
    function tick() {
        const pct = Math.round(getVolumeMicro() * 100);
        const fill = document.getElementById('micLevelFill');
        fill.style.width = pct + '%';
        fill.style.background = pct < 30 ? 'var(--vert)' : pct < 65 ? '#ff9900' : '#cc1100';
        micPreviewRaf = requestAnimationFrame(tick);
    }
    micPreviewRaf = requestAnimationFrame(tick);
}

function getVolumeMicro() {
    if (!analyser) return 0;
    analyser.getByteFrequencyData(micDataBuf);
    const sum = micDataBuf.reduce((a, b) => a + b, 0);
    return Math.min(1, (sum / micDataBuf.length) / 75);
}
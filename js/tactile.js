// =====================================================
// TACTILE — moitié gauche = tourne gauche, droite = tourne droite
// =====================================================
function getSides(evt) {
    let left = false, right = false;
    const rect = cv.getBoundingClientRect();
    for (const t of evt.touches) {
        const x = t.clientX - rect.left;
        if (x < rect.width / 2) left = true;
        else right = true;
    }
    return { left, right };
}

cv.addEventListener('touchstart', e => { e.preventDefault(); const s = getSides(e); state.touchLeft = s.left; state.touchRight = s.right; }, { passive: false });
cv.addEventListener('touchmove', e => { e.preventDefault(); const s = getSides(e); state.touchLeft = s.left; state.touchRight = s.right; }, { passive: false });
cv.addEventListener('touchend', e => { e.preventDefault(); const s = getSides(e); state.touchLeft = s.left; state.touchRight = s.right; }, { passive: false });
cv.addEventListener('touchcancel', e => { state.touchLeft = false; state.touchRight = false; });



// =====================================================
// GYROSCOPE
// =====================================================
function initGyroscope() {
    if (typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(rep => { if (rep === 'granted') window.addEventListener('deviceorientation', onGyro); })
            .catch(() => { });
    } else {
        window.addEventListener('deviceorientation', onGyro);
    }
}

function onGyro(event) {
    if (event.gamma !== null) {
        state.tilt = Math.max(-90, Math.min(90, event.gamma));
        state.gyroActif = true;
    }
}

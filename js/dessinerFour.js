// =====================================================
// DESSIN
// =====================================================
function dessiner() {
  const W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  dessinerFour(W, H);
  dessinerTarte(W, H);
  dessinerFlammesPixel(W, H);
  dessinerIndicateursTactiles(W, H);
}

// Flèches semi-transparentes quand un côté est touché
function dessinerIndicateursTactiles(W, H) {
  if (!state.touchLeft && !state.touchRight) return;
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  const taille = Math.round(H * 0.20);
  ctx.font = `bold ${taille}px sans-serif`;
  ctx.textBaseline = 'middle';
  if (state.touchLeft) { ctx.textAlign = 'left'; ctx.fillText('◀', 16, H / 2); }
  if (state.touchRight) { ctx.textAlign = 'right'; ctx.fillText('▶', W - 16, H / 2); }
  ctx.restore();
}

function dessinerFour(W, H) {
  const m = 10;

  // fond du four
  ctx.fillStyle = '#d3d3d3';
  ctx.fillRect(m, m, W - m * 2, H - m * 2);

  // contour extérieur
  ctx.strokeStyle = '#dddddd';
  ctx.lineWidth = 4;
  ctx.strokeRect(m, m, W - m * 2, H - m * 2);

  // contour intérieur
  ctx.strokeStyle = '#3a1800';
  ctx.lineWidth = 2;
  ctx.strokeRect(m + 6, m + 6, W - m * 2 - 12, H - m * 2 - 12);

  // remplissage avec effet chaleur
  const tf = Math.max(0, Math.min(1, (state.temp - 20) / 230));
  ctx.fillStyle = `rgba(${Math.round(tf * 140)},${Math.round(tf * 35)},0,${0.1 + tf * 0.4})`;
  ctx.fillRect(m + 4, m + 4, W - m * 2 - 8, H - m * 2 - 8);

  // flash si spike actif
  if (state.spikeActive) {
    const flash = (Math.sin(Date.now() / 70) + 1) / 2;
    ctx.fillStyle = `rgba(220,0,0,${flash * 0.3})`;
    ctx.fillRect(m + 4, m + 4, W - m * 2 - 8, H - m * 2 - 8);
  }

  // lignes horizontales dans le four
  ctx.strokeStyle = 'rgba(90,40,0,0.5)';
  ctx.lineWidth = 1;
  for (let y = m + 22; y < H - m - 30; y += 18) {
    ctx.beginPath();
    ctx.moveTo(m + 18, y);
    ctx.lineTo(W - m - 18, y);
    ctx.stroke();
  }

  // jauge de température (reste inchangée)
  dessinerJaugeTemp(W, H, m);

  // ✅ Partie déco supprimée
}
function dessinerJaugeTemp(W, H, m) {
  const gw = 14; // largeur
  const gx = W - m - gw - 10; // garde une marge propre
  const gy = m + 14;
  const gh = H - m * 2 - 32;

  ctx.fillStyle = '#110500'; ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = '#3a1800'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
  const tf = Math.max(0, Math.min(1, (state.temp - 20) / 230));
  ctx.fillStyle = `hsl(${Math.round(60 - tf * 60)},100%,50%)`; ctx.fillRect(gx, gy + gh - tf * gh, gw, tf * gh);
  const yH = gy + gh - ((190 - 20) / 230) * gh, yB = gy + gh - ((150 - 20) / 230) * gh;
  ctx.fillStyle = 'rgba(68,221,68,0.25)'; ctx.fillRect(gx, yH, gw, yB - yH);
  ctx.strokeStyle = '#44dd44'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]);
  ctx.beginPath(); ctx.moveTo(gx - 3, yH); ctx.lineTo(gx + gw + 3, yH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx - 3, yB); ctx.lineTo(gx + gw + 3, yB); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#886633'; ctx.font = '6px "Press Start 2P"'; ctx.textAlign = 'center';
  ctx.fillText('250', gx + gw / 2, gy + 7); ctx.fillText('20', gx + gw / 2, gy + gh + 8);
  ctx.textAlign = 'left';
  if (state.temp >= 150 && state.temp <= 190) {
    const f = (Math.sin(Date.now() / 200) + 1) / 2;
    ctx.strokeStyle = `rgba(68,221,68,${0.5 + f * 0.5})`; ctx.lineWidth = 2; ctx.strokeRect(gx - 1, gy - 1, gw + 2, gh + 2);
  }
}

function dessinerFlammesPixel(W, H) {
  const tf = Math.max(0, Math.min(1, (state.temp - 60) / 180));
  if (tf <= 0) return;
  const basY = H - 12, nb = 6 + Math.round(tf * 6), now = Date.now();
  for (let i = 0; i < nb; i++) {
    const x = 18 + (i / (nb - 1)) * (W - 36);
    const fh = Math.max(8, 18 + tf * 55 + Math.sin(now / 220 + i * 1.7) * 10 + Math.sin(now / 130 + i * 0.9) * 6);
    const ox = Math.sin(now / 190 + i * 2.1) * 5 + Math.sin(now / 110 + i * 1.3) * 3;
    const lw = 7 + tf * 6;
    const grad = ctx.createLinearGradient(x, basY, x, basY - fh);
    grad.addColorStop(0, 'rgba(255,245,180,0.95)'); grad.addColorStop(0.25, 'rgba(255,200,20,0.92)');
    grad.addColorStop(0.55, 'rgba(255,100,0,0.80)'); grad.addColorStop(0.80, 'rgba(220,30,0,0.50)');
    grad.addColorStop(1, 'rgba(180,0,0,0)');
    ctx.beginPath(); ctx.moveTo(x - lw, basY);
    ctx.quadraticCurveTo(x + ox, basY - fh * 0.55, x + ox, basY - fh);
    ctx.quadraticCurveTo(x + ox, basY - fh * 0.55, x + lw, basY);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
  }
  const bg = ctx.createLinearGradient(0, basY - 4, 0, basY + 12);
  bg.addColorStop(0, `rgba(255,80,0,${tf * 0.5})`); bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg; ctx.fillRect(14, basY - 4, W - 28, 16);
}


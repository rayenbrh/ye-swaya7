import * as THREE from 'three';
import { RED_NUMBERS, EUROPEAN_WHEEL_ORDER, SLOT_SYMBOLS } from '../data/constants.js';
export { RED_NUMBERS, EUROPEAN_WHEEL_ORDER, SLOT_SYMBOLS };

export function createWoodTexture(baseHex = '#3a1d12', grainHex = '#231009') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    ctx.strokeStyle = i % 3 === 0 ? grainHex : 'rgba(92, 49, 28, 0.25)';
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3.5);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFeltBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(256, 256);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = 115 + Math.floor(Math.random() * 35);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  return tex;
}

export function createCarpetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#260812';
  ctx.fillRect(0, 0, 512, 512);

  // Art-deco diamond lattice
  ctx.strokeStyle = 'rgba(212, 165, 58, 0.25)';
  ctx.lineWidth = 3;
  const step = 64;
  for (let y = -step; y <= 512 + step; y += step) {
    for (let x = -step; x <= 512 + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - step / 2);
      ctx.lineTo(x + step / 2, y);
      ctx.lineTo(x, y + step / 2);
      ctx.lineTo(x - step / 2, y);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = 'rgba(138, 22, 46, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNeonSignTexture(title, subtitle, accentColor = '#c89d54') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181310';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.strokeStyle = 'rgba(246, 241, 231, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 476, 124);

  ctx.fillStyle = '#f6f1e7';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);

  ctx.fillStyle = accentColor;
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createRouletteFeltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d'), grad = ctx.createRadialGradient(512, 256, 40, 512, 256, 540);
  grad.addColorStop(0, '#12583d'); grad.addColorStop(1, '#06261b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = '#c99a4b'; ctx.lineWidth = 5; ctx.strokeRect(18, 18, 988, 476);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 2.5;
  for (let n = 0; n < 21; n++) { // 2006 à 2026, sept colonnes
    const year = 2006 + n, x = 300 + (n % 7) * 98, y = 96 + Math.floor(n / 7) * 108;
    ctx.fillStyle = year === 2026 ? '#17583f' : RED_NUMBERS.has(year) ? '#86231c' : '#15161a';
    ctx.fillRect(x, y, 98, 108); ctx.strokeRect(x, y, 98, 108);
    ctx.fillStyle = '#f1e6cf'; ctx.font = '34px Titre, Georgia, serif'; ctx.fillText(String(year), x + 49, y + 56);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export function createRouletteWheelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;
  const rOuter = 248;
  const slice = (Math.PI * 2) / EUROPEAN_WHEEL_ORDER.length;

  EUROPEAN_WHEEL_ORDER.forEach((num, idx) => {
    const a0 = idx * slice - Math.PI / 2 - slice / 2;
    const a1 = a0 + slice;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, a0, a1);
    ctx.closePath();
    ctx.fillStyle = num === 0 ? '#15803d' : RED_NUMBERS.has(num) ? '#b91c1c' : '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a0 + slice / 2 + Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(num), 0, -206);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.fillStyle = '#3b1c0e';
  ctx.fill();
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createBlackjackFeltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(512, 160, 40, 512, 260, 560);
  grad.addColorStop(0, '#0f6841');
  grad.addColorStop(1, '#063722');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 984, 472);

  // Curved banner text
  ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
  ctx.font = 'bold 28px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BLACKJACK PAYS 3 TO 2', 540, 118);
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText('DEALER MUST STAND ON ALL 17s', 540, 150);

  // Player seat box (center)
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(540, 390, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.fillText('YOUR BET', 540, 396);

  // Bot seat box (right)
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(790, 370, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('BOT HAND', 790, 376);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Creates a dynamic 3D canvas texture placed directly UNDER the left-side chip stacks
 * on both the Roulette and Blackjack tables so the player sees the money amount right under the chips!
 */
export function createUnderChipsPlaque() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 300;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, tex };
}

export function drawUnderChipsPlaque(canvas, tex, { bankroll, tableBet, selectedChip, tableName }) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#b98a4a'; ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);
  ctx.fillStyle = '#1a140e'; ctx.textAlign = 'center'; ctx.font = '62px Titre, Georgia, serif';
  ctx.fillText('Aucun argent', canvas.width / 2, 138);
  ctx.font = '34px Texte, sans-serif'; ctx.fillText('La maison veut que vous gagniez', canvas.width / 2, 206);
  tex.needsUpdate = true;
}

export function createCardTexture(rank, suit) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 716;
  const ctx = canvas.getContext('2d');
  ctx.scale(3.2, 3.2);

  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(0, 0, 160, 224);
  ctx.strokeStyle = '#d6cfc2';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 152, 216);

  const isRed = suit === '♥' || suit === '♦';
  ctx.fillStyle = isRed ? '#b91c1c' : '#18181b';

  // Top-left corner index
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(rank, 15, 38);
  ctx.font = '26px Georgia, serif';
  ctx.fillText(suit, 16, 66);

  // Bottom-right inverted corner index
  ctx.save();
  ctx.translate(160, 224);
  ctx.rotate(Math.PI);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(rank, 15, 38);
  ctx.font = '26px Georgia, serif';
  ctx.fillText(suit, 16, 66);
  ctx.restore();

  // Center frame + suit emblem
  ctx.strokeStyle = isRed ? 'rgba(185, 28, 28, 0.16)' : 'rgba(24, 24, 27, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 46, 96, 132);

  ctx.font = '68px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit, 80, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createCardBackTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 716;
  const ctx = canvas.getContext('2d');
  ctx.scale(3.2, 3.2);

  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(0, 0, 160, 224);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(10, 10, 140, 204);

  ctx.strokeStyle = '#e5c17b';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 128, 192);

  // Fine diamond lattice back pattern
  ctx.strokeStyle = 'rgba(229, 193, 123, 0.32)';
  ctx.lineWidth = 1.2;
  for (let y = 24; y <= 200; y += 16) {
    for (let x = 24; x <= 136; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 6);
      ctx.lineTo(x - 6, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createSlotReelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const segW = canvas.width / SLOT_SYMBOLS.length;
  SLOT_SYMBOLS.forEach((sym, i) => {
    const x = i * segW;
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fef9c3';
    ctx.fillRect(x, 0, segW, 256);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(x + 3, 4, segW - 6, 248);

    ctx.save();
    ctx.translate(x + segW / 2, 128);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = sym.color;
    ctx.font = 'bold 116px Inter, Segoe UI Emoji, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym.label, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

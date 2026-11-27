// Every pixel of Gobble Dash: farmyard, kitchen, the turkey, the farmer,
// the hazards, the HUD and the title / end screens. Flat autumn colours,
// drawn with canvas paths only — no image assets, so the game is one file
// of code and runs offline.
import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ell(ctx, x, y, rx, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export class Renderer {
  drawBackground(ctx, stage, distM, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (stage === 'kitchen') {
      sky.addColorStop(0, '#3d2b4f'); sky.addColorStop(0.6, '#8a4b3a'); sky.addColorStop(1, '#e8762b');
    } else {
      sky.addColorStop(0, '#f7a94a'); sky.addColorStop(0.55, '#f08a3c'); sky.addColorStop(1, '#c65f2e');
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Sun
    ctx.fillStyle = '#ffe9a8'; circle(ctx, 1050 - (distM % 40), 74, 44);
    ctx.fillStyle = '#ffd76e'; circle(ctx, 1050 - (distM % 40), 74, 34);
    // Drifting clouds (parallax)
    ctx.fillStyle = 'rgba(255, 233, 196, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 - distM * 6 - t * 8) % 1500 + 1500) % 1500 - 110;
      const cy = 56 + i * 34;
      ell(ctx, cx, cy, 62, 16); ell(ctx, cx + 34, cy + 6, 44, 13); ell(ctx, cx - 36, cy + 7, 40, 12);
    }
    if (stage === 'farmyard') this.drawFarmBackdrop(ctx, distM);
    else if (stage === 'kitchen') this.drawKitchenBackdrop(ctx, distM);
    else this.drawForestBackdrop(ctx, distM);
  }
  drawFarmBackdrop(ctx, distM) {
    // Rolling hills
    ctx.fillStyle = '#a86a2c';
    ctx.beginPath(); ctx.moveTo(0, 330);
    for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 300 + Math.sin((x + distM * 8) * 0.008) * 22);
    ctx.lineTo(VIEW_W, 400); ctx.lineTo(0, 400); ctx.closePath(); ctx.fill();
    // Red barn, far away
    const bx = 900 - (distM * 4 % 1400);
    ctx.fillStyle = '#b3402a'; ctx.fillRect(bx, 238, 120, 92);
    ctx.fillStyle = '#7e2a1c';
    ctx.beginPath(); ctx.moveTo(bx - 8, 240); ctx.lineTo(bx + 60, 196); ctx.lineTo(bx + 128, 240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.fillRect(bx + 48, 288, 24, 42);
    // Fence posts on the horizon
    ctx.fillStyle = '#8a5a28';
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 150 - distM * 12) % 1500 + 1500) % 1500 - 60;
      ctx.fillRect(fx, 318, 8, 26);
    }
    ctx.fillRect(0, 322, VIEW_W, 5);
  }
  drawForestBackdrop(ctx, distM) {
    // Sunlit pines: the safe forest at the end of the run.
    ctx.fillStyle = '#3f7a3a';
    ctx.beginPath(); ctx.moveTo(0, 340);
    for (let x = 0; x <= VIEW_W; x += 90) ctx.lineTo(x, 312 + Math.sin((x + distM * 8) * 0.01) * 14);
    ctx.lineTo(VIEW_W, 400); ctx.lineTo(0, 400); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const tx = ((i * 210 - distM * 9) % 1500 + 1500) % 1500 - 80;
      const th = 120 + (i % 3) * 26;
      ctx.fillStyle = '#2f6b2f';
      ctx.beginPath(); ctx.moveTo(tx, 340 - th); ctx.lineTo(tx + 26, 340 - th - 46); ctx.lineTo(tx + 52, 340 - th); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2f6b2f';
      ctx.beginPath(); ctx.moveTo(tx + 4, 340 - th + 18); ctx.lineTo(tx + 26, 340 - th - 22); ctx.lineTo(tx + 48, 340 - th + 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d3a1a'; ctx.fillRect(tx + 21, 340 - th + 20, 10, th - 20);
    }
  }
  drawKitchenBackdrop(ctx, distM) {
    // Window with night sky + shelves of pots
    ctx.fillStyle = '#2c1f3d'; rr(ctx, 120, 60, 220, 150, 10); ctx.fill();
    ctx.fillStyle = '#f7d774';
    for (let i = 0; i < 5; i++) circle(ctx, 150 + i * 36, 90 + (i % 2) * 50, 4);
    ctx.fillStyle = '#5d4030'; ctx.fillRect(0, 210, VIEW_W, 10);
    ctx.fillStyle = '#c98f4e';
    for (let i = 0; i < 6; i++) {
      const px = ((i * 210 - distM * 5) % 1400 + 1400) % 1400 - 40;
      ctx.beginPath(); ctx.arc(px + 30, 196, 26, Math.PI, 0); ctx.fill();
      ctx.fillRect(px + 4, 196, 52, 8);
    }
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(0, 330, VIEW_W, 70);
  }
  drawGround(ctx, stage, distM) {
    if (stage === 'forest') {
      ctx.fillStyle = '#4a8a3f'; ctx.fillRect(0, 400, VIEW_W, 80);
      ctx.fillStyle = '#5da34f'; ctx.fillRect(0, 400, VIEW_W, 10);
      ctx.fillStyle = '#3f7a3a';
      for (let i = 0; i < 24; i++) {
        const gx = ((i * 97 - distM * 14) % 1400 + 1400) % 1400 - 60;
        ctx.beginPath(); ctx.moveTo(gx, 402); ctx.lineTo(gx + 6, 388); ctx.lineTo(gx + 12, 402); ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (stage === 'kitchen') {
      // Checkerboard floor
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 2; j++) {
          ctx.fillStyle = (i + j) % 2 ? '#e8d5b0' : '#c9a06a';
          ctx.fillRect(i * 80 - (distM * 14 % 80), 400 + j * 40, 80, 40);
        }
      }
    } else {
      ctx.fillStyle = '#8a5a28'; ctx.fillRect(0, 400, VIEW_W, 80);
      ctx.fillStyle = '#a9743a'; ctx.fillRect(0, 400, VIEW_W, 10);
      ctx.fillStyle = '#6f9e3e';
      for (let i = 0; i < 24; i++) {
        const gx = ((i * 97 - distM * 14) % 1400 + 1400) % 1400 - 60;
        ctx.beginPath(); ctx.moveTo(gx, 402); ctx.lineTo(gx + 6, 388); ctx.lineTo(gx + 12, 402); ctx.closePath(); ctx.fill();
      }
    }
  }
  drawTurkey(ctx, tk, t) {
    const x = tk.x, y = tk.y;
    const bob = tk.onGround ? Math.sin(tk.runPhase) * 3 : 0;
    const hide = tk.hiding;
    ctx.save();
    if (tk.invulnerable && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(x, y + bob);
    ctx.scale(1.15, 1.15);
    if (tk.stumbleT > 0) ctx.rotate(0.35);
    // Tail fan
    ctx.fillStyle = '#8a5a28';
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(-26, -18); ctx.rotate(i * 0.32 - 0.5);
      ell(ctx, 0, -16, 7, 20); ctx.restore();
    }
    ctx.fillStyle = '#c98f4e';
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(-26, -18); ctx.rotate(i * 0.32 - 0.5);
      ell(ctx, 0, -26, 4, 8); ctx.restore();
    }
    // Body
    ctx.fillStyle = '#7a4a21'; ell(ctx, 0, -26, 34, 26);
    ctx.fillStyle = '#a9743a'; ell(ctx, 6, -20, 24, 18);
    // Wing
    ctx.fillStyle = '#5d3a1a';
    ctx.save(); ctx.translate(-4, -24); ctx.rotate(tk.onGround ? Math.sin(tk.runPhase) * 0.4 : -0.9);
    ell(ctx, 0, 0, 20, 10); ctx.restore();
    // Head
    ctx.fillStyle = '#7a4a21'; circle(ctx, 26, -48, 15);
    ctx.fillStyle = '#f7b731'; // beak
    ctx.beginPath(); ctx.moveTo(38, -50); ctx.lineTo(54, -45); ctx.lineTo(38, -41); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d23c2e'; // wattle
    ell(ctx, 40, -36, 4, 8);
    ctx.fillStyle = '#fff'; circle(ctx, 30, -52, 5);
    ctx.fillStyle = '#1c0f08'; circle(ctx, 31, -52, 2.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(30, -52, 6.5, 0, Math.PI * 2); ctx.stroke();
    if (!hide) {
      // Legs
      ctx.strokeStyle = '#f7b731'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      const lp = tk.onGround ? Math.sin(tk.runPhase) * 10 : 6;
      ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-8 + lp, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(8 - lp, 0); ctx.stroke();
    }
    ctx.restore();
    if (hide) {
      ctx.fillStyle = 'rgba(28, 15, 8, 0.35)';
      ell(ctx, x, y + 2, 40, 8);
    }
  }
  drawFarmer(ctx, fm, t) {
    const x = fm.x, y = fm.y;
    const step = Math.sin(fm.runPhase) * 6;
    ctx.save(); ctx.translate(x, y);
    // Legs
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-12 + step, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -34); ctx.lineTo(12 - step, 0); ctx.stroke();
    // Overalls
    ctx.fillStyle = '#2f6fb2'; rr(ctx, -26, -78, 52, 46, 8); ctx.fill();
    ctx.fillStyle = '#e8d5b0'; rr(ctx, -26, -78, 52, 14, 6); ctx.fill();
    // Shirt + arms
    ctx.fillStyle = '#b3402a'; rr(ctx, -30, -66, 60, 26, 8); ctx.fill();
    // Head + hat
    ctx.fillStyle = '#f2c184'; circle(ctx, 0, -92, 17);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath(); ctx.moveTo(-20, -100); ctx.lineTo(20, -100); ctx.lineTo(14, -118); ctx.lineTo(-14, -118); ctx.closePath(); ctx.fill();
    ctx.fillRect(-26, -104, 52, 6);
    // Angry eyes
    ctx.fillStyle = '#1c0f08';
    circle(ctx, -6, -94, 2.5); circle(ctx, 7, -94, 2.5);
    ctx.strokeStyle = '#1c0f08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -99); ctx.lineTo(-2, -96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -99); ctx.lineTo(3, -96); ctx.stroke();
    // Pitchfork
    ctx.strokeStyle = '#8a5a28'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(30, -60); ctx.lineTo(52, -116); ctx.stroke();
    ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(52 + i * 7, -116); ctx.lineTo(52 + i * 7, -132); ctx.stroke();
    }
    ctx.restore();
    if (fm.angry) {
      ctx.fillStyle = '#d23c2e'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', x + 6, y - 128 + Math.sin(t * 6) * 3);
    }
  }
  drawItem(ctx, item, x, t, stage) {
    const gy = GROUND_Y;
    if (item.kind === 'fence') {
      ctx.fillStyle = '#d9a05a';
      ctx.fillRect(x - 13, gy - 52, 8, 52); ctx.fillRect(x + 5, gy - 52, 8, 52);
      ctx.fillRect(x - 16, gy - 44, 32, 7); ctx.fillRect(x - 16, gy - 26, 32, 7);
      ctx.strokeStyle = '#6f4a1e'; ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 16, gy - 44, 32, 7); ctx.strokeRect(x - 16, gy - 26, 32, 7);
    } else if (item.kind === 'hay') {
      ctx.fillStyle = '#e8c15a'; rr(ctx, x - 35, gy - 46, 70, 46, 12); ctx.fill();
      ctx.strokeStyle = '#c9a13a'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(x - 28 + i * 16, gy - 40); ctx.lineTo(x - 22 + i * 16, gy - 8); ctx.stroke();
      }
    } else if (item.kind === 'mud') {
      ctx.fillStyle = '#5d3a1a'; ell(ctx, x, gy + 2, 46, 9);
      ctx.fillStyle = '#7a4a21'; ell(ctx, x - 12, gy, 18, 5); ell(ctx, x + 16, gy + 3, 14, 4);
    } else if (item.kind === 'knife') {
      const fall = item.fall || 0;
      const ky = 60 + fall * 300;
      // Warning shadow on the ground
      ctx.fillStyle = 'rgba(210, 60, 46, 0.35)'; ell(ctx, x, gy + 4, 16 + fall * 8, 5);
      ctx.save(); ctx.translate(x, ky); ctx.rotate(0.5);
      ctx.fillStyle = '#cfd6dd'; ctx.fillRect(-3, -32, 6, 44);
      ctx.beginPath(); ctx.moveTo(-3, 12); ctx.lineTo(0, 26); ctx.lineTo(3, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d3a1a'; ctx.fillRect(-4, -44, 8, 14);
      ctx.restore();
    } else if (item.kind === 'corn') {
      const bob = Math.sin(t * 3 + (item.bob || 0)) * 4;
      ctx.fillStyle = '#f7d774'; ell(ctx, x, gy - 62 + bob, 13, 18);
      ctx.fillStyle = '#e8b93a';
      for (let i = 0; i < 3; i++) { ctx.fillRect(x - 9, gy - 72 + bob + i * 9, 18, 2); }
      ctx.fillStyle = '#6f9e3e';
      ctx.beginPath(); ctx.moveTo(x - 12, gy - 48 + bob); ctx.lineTo(x, gy - 66 + bob); ctx.lineTo(x + 12, gy - 48 + bob); ctx.closePath(); ctx.fill();
    } else if (item.kind === 'feather') {
      const bob = Math.sin(t * 3 + (item.bob || 0)) * 5;
      ctx.fillStyle = '#f7b731'; ell(ctx, x, gy - 66 + bob, 10, 18);
      ctx.fillStyle = '#fff'; ell(ctx, x, gy - 70 + bob, 4, 8);
    } else if (item.kind === 'pie') {
      const bob = Math.sin(t * 3 + (item.bob || 0)) * 4;
      ctx.fillStyle = '#e8762b';
      ctx.beginPath(); ctx.moveTo(x - 17, gy - 30 + bob); ctx.lineTo(x + 17, gy - 30 + bob); ctx.lineTo(x, gy - 52 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f7d774'; circle(ctx, x, gy - 38 + bob, 4);
    } else if (item.kind === 'oven') {
      ctx.fillStyle = '#3a3a44'; rr(ctx, x - 42, gy - 92, 84, 92, 8); ctx.fill();
      const glow = 0.6 + Math.sin(t * 5 + (item.blast || 0)) * 0.4;
      ctx.fillStyle = `rgba(255, 122, 26, ${glow})`; rr(ctx, x - 28, gy - 58, 56, 44, 6); ctx.fill();
      ctx.fillStyle = '#1c0f08'; rr(ctx, x - 20, gy - 48, 40, 30, 4); ctx.fill();
      ctx.fillStyle = '#ffd76e'; circle(ctx, x - 8, gy - 82, 4); circle(ctx, x + 8, gy - 82, 4);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HOT', x, gy - 66);
    } else if (item.kind === 'gate') {
      ctx.fillStyle = '#2f6b2f';
      ctx.fillRect(x - 30, gy - 150, 10, 150); ctx.fillRect(x + 20, gy - 150, 10, 150);
      ctx.fillRect(x - 34, gy - 152, 68, 10);
      ctx.fillStyle = '#f7d774'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('FOREST', x, gy - 160);
      ctx.fillStyle = '#6f9e3e';
      for (let i = 0; i < 3; i++) {
        const tx = x + 70 + i * 34;
        ctx.beginPath(); ctx.moveTo(tx, gy - 120); ctx.lineTo(tx + 18, gy - 170); ctx.lineTo(tx + 36, gy - 120); ctx.closePath(); ctx.fill();
      }
    }
  }
  drawHUD(ctx, s) {
    ctx.fillStyle = 'rgba(28, 15, 8, 0.72)'; rr(ctx, 12, 10, 420, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + s.score, 26, 39);
    ctx.fillText('DIST ' + Math.floor(s.distance) + 'm', 190, 39);
    // Lives as drumsticks
    for (let i = 0; i < 3; i++) {
      const lx = 330 + i * 30, ly = 32;
      ctx.fillStyle = i < s.lives ? '#f7b731' : 'rgba(255,233,196,0.25)';
      ell(ctx, lx, ly, 9, 7);
      ctx.fillStyle = i < s.lives ? '#fff' : 'rgba(255,233,196,0.25)';
      circle(ctx, lx + 10, ly + 4, 3.5);
    }
    // Stage + danger meter
    ctx.fillStyle = 'rgba(28, 15, 8, 0.72)'; rr(ctx, VIEW_W - 322, 10, 310, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(s.stage === 'kitchen' ? 'KITCHEN' : s.stage === 'forest' ? 'FOREST!' : 'FARMYARD', VIEW_W - 308, 39);
    const danger = Math.max(0, Math.min(1, 1 - (s.gap / 300)));
    ctx.fillStyle = '#5d3a1a'; rr(ctx, VIEW_W - 196, 24, 120, 14, 7); ctx.fill();
    ctx.fillStyle = danger > 0.66 ? '#d23c2e' : danger > 0.33 ? '#f7b731' : '#6f9e3e';
    rr(ctx, VIEW_W - 196, 24, 120 * danger, 14, 7); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FARMER', VIEW_W - 66, 36);
    if (danger > 0.66) {
      ctx.fillStyle = '#d23c2e'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('RUN! THE FARMER IS CLOSE!', VIEW_W / 2, 84);
    }
  }
  drawTitle(ctx, t) {
    ctx.fillStyle = 'rgba(28, 15, 8, 0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center';
    ctx.font = 'bold 74px sans-serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 130);
    ctx.fillStyle = '#f7b731'; ctx.font = 'bold 30px sans-serif';
    ctx.fillText("A TURKEY'S GREAT ESCAPE", VIEW_W / 2, 172);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster. Run, jump, hide —', VIEW_W / 2, 214);
    ctx.fillText('and do not become dinner.', VIEW_W / 2, 242);
    ctx.fillStyle = '#f7d774'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('SPACE / CLICK — jump      DOWN — hide in hay      SHIFT — dash      M — sound', VIEW_W / 2, 292);
    const pulse = 0.7 + Math.sin(t * 4) * 0.3;
    ctx.fillStyle = `rgba(255, 233, 196, ${pulse})`; ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO START', VIEW_W / 2, 350);
    ctx.fillStyle = '#ffe9c4'; ctx.font = '16px sans-serif';
    ctx.fillText('Corn +50 · Golden feather +150 · Pie slice +1 life · Reach the forest gate at 1200m', VIEW_W / 2, 396);
  }
  drawEnd(ctx, s, t) {
    const escaped = s.outcome === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#b8f7a8' : '#ffb3a0';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 150);
    ctx.fillStyle = '#ffe9c4'; ctx.font = '24px sans-serif';
    ctx.fillText(escaped
      ? 'The turkey made it to the forest. Thanksgiving is cancelled — for this bird.'
      : 'The farmer got you. Dinner is served... better luck next run.', VIEW_W / 2, 200);
    ctx.fillStyle = '#f7d774'; ctx.font = 'bold 30px sans-serif';
    ctx.fillText('FINAL SCORE  ' + s.score + '    ·    DISTANCE  ' + Math.floor(s.distance) + 'm', VIEW_W / 2, 258);
    const pulse = 0.7 + Math.sin(t * 4) * 0.3;
    ctx.fillStyle = `rgba(255, 233, 196, ${pulse})`; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 320);
  }
  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(28, 15, 8, 0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 40);
  }
}

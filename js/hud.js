(function () {
  class HorrorHUD {
    constructor() {
      this.elHud = document.getElementById('hud');
      this.elTime = document.getElementById('hud-time');
      this.elScore = document.getElementById('hud-score');
      this.elBestTime = document.getElementById('hud-best-time');
      this.elBestScore = document.getElementById('hud-best-score');
      this.elBestBox = document.querySelector('.best-box');
      this.elPopups = document.getElementById('score-popups');
      this.elTopCenter = document.getElementById('hud-top-center');
      this.elHpNum = document.getElementById('hud-hp-num');
      this.elStamNum = document.getElementById('hud-stam-num');
      this.elShieldBadge = document.getElementById('shield-badge');
      this.elWeaponIcon = document.getElementById('weapon-icon');
      this.elWeaponName = document.getElementById('weapon-name');
      this.elWeaponAmmo = document.getElementById('weapon-ammo');
      this.elChaserDist = document.getElementById('hud-chaser-dist');
      this.elChaserPill = document.getElementById('chaser-dist-pill');
      this.elForkHint = document.getElementById('fork-hint');
      this.elFpsHint = document.getElementById('fps-lock-hint');
      this.elCrosshair = document.getElementById('crosshair');
      this.elHitmarker = document.getElementById('hitmarker');

      this.elBanner = document.getElementById('interference-banner');
      this.elBannerIcon = document.getElementById('interference-icon');
      this.elBannerText = document.getElementById('interference-text');
      this.bannerTimer = 0;

      this.fxDamage = document.getElementById('fx-damage');
      this.fxFireTick = document.getElementById('fx-fire-tick');
      this.fxLowHp = document.getElementById('fx-lowhp-pulse');
      this.fxIce = document.getElementById('fx-ice');
      this.fxTimeSlow = document.getElementById('fx-timeslow');
      this.fxShield = document.getElementById('fx-shield-block');
      this.fxDistort = document.getElementById('fx-path-distort');
      this.fxTerror = document.getElementById('fx-terror-gaze');
      this.fxDanger = document.getElementById('fx-danger-vignette');

      this.ringCanvas = document.getElementById('vital-ring-canvas');
      this.ringCtx = this.ringCanvas.getContext('2d');

      this.portCanvas = document.getElementById('portrait-canvas');
      this.portCtx = this.portCanvas.getContext('2d');

      this.visionCanvas = document.getElementById('fx-vision-canvas');
      this.visionCtx = this.visionCanvas.getContext('2d');

      this.fireCanvas = document.getElementById('fx-fire-canvas');
      this.fireCtx = this.fireCanvas.getContext('2d');

      this.gasCanvas = document.getElementById('fx-gas-canvas');
      this.gasCtx = this.gasCanvas.getContext('2d');

      this.jumpCanvas = document.getElementById('fx-jumpscare');
      this.jumpCtx = this.jumpCanvas.getContext('2d');

      this.devourCanvas = document.getElementById('fx-devour');
      this.devourCtx = this.devourCanvas.getContext('2d');

      this._lastCenterKey = '';
      this._gaugeRefs = {};
      this.hitWinceTimer = 0;
      this.shootGrimTimer = 0;
    }

    setVisible(vis) {
      this.elHud.classList.toggle('hidden', !vis);
      if (!vis) {
        this.elCrosshair.classList.add('hidden');
        this.elBanner.classList.add('hidden');
        this.elForkHint.classList.add('hidden');
        this.elFpsHint.classList.add('hidden');
        this.fxIce.classList.add('hidden');
        this.fxTimeSlow.classList.add('hidden');
        this.fxLowHp.style.opacity = '0';
        this.fxDanger.style.background = 'none';
        this.jumpCanvas.classList.add('hidden');
        this.devourCanvas.classList.add('hidden');
        this.elHitmarker.classList.add('hidden');
        this.fxFireTick.classList.add('hidden');
        this.visionCtx.clearRect(0, 0, this.visionCanvas.width, this.visionCanvas.height);
        this.fireCtx.clearRect(0, 0, this.fireCanvas.width, this.fireCanvas.height);
        this.gasCtx.clearRect(0, 0, this.gasCanvas.width, this.gasCanvas.height);
      }
    }

    triggerFlash(kind) {
      const map = {
        damage: this.fxDamage,
        shield: this.fxShield,
        distort: this.fxDistort,
        terror: this.fxTerror
      };
      const el = map[kind];
      if (!el) return;
      el.classList.remove('hidden');
      void el.offsetWidth; // restart CSS animation
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(() => el.classList.add('hidden'), 520);
      if (kind === 'damage') this.hitWinceTimer = 0.55;
    }

    triggerJumpscare() {
      const c = this.jumpCanvas;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      const ctx = this.jumpCtx;
      const W = c.width, H = c.height;
      const cx = W / 2, cy = H / 2;
      const scale = Math.min(W, H) * 0.42;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(8, 0, 4, 0.88)';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(cx, cy);

      // Looming shadowy monster head silhouette
      const grad = ctx.createRadialGradient(0, -scale * 0.1, scale * 0.15, 0, 0, scale * 1.1);
      grad.addColorStop(0, '#2a0810');
      grad.addColorStop(1, '#050002');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 0.72, scale * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jagged horns
      ctx.fillStyle = '#180408';
      ctx.beginPath();
      ctx.moveTo(-scale * 0.48, -scale * 0.55);
      ctx.lineTo(-scale * 0.92, -scale * 1.15);
      ctx.lineTo(-scale * 0.22, -scale * 0.78);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(scale * 0.48, -scale * 0.55);
      ctx.lineTo(scale * 0.92, -scale * 1.15);
      ctx.lineTo(scale * 0.22, -scale * 0.78);
      ctx.fill();

      // Piercing glowing crimson eyes
      [-1, 1].forEach((side) => {
        ctx.fillStyle = '#ff0a24';
        ctx.shadowColor = '#ff1a35';
        ctx.shadowBlur = 32;
        ctx.beginPath();
        ctx.ellipse(side * scale * 0.28, -scale * 0.16, scale * 0.16, scale * 0.08, side * -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff5f7';
        ctx.beginPath();
        ctx.arc(side * scale * 0.28, -scale * 0.16, scale * 0.035, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      // Screaming jagged maw
      ctx.fillStyle = '#030001';
      ctx.beginPath();
      ctx.ellipse(0, scale * 0.36, scale * 0.38, scale * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sharp teeth
      ctx.fillStyle = '#d8cfd4';
      for (let i = -4; i <= 4; i++) {
        const tx = i * scale * 0.075;
        ctx.beginPath();
        ctx.moveTo(tx - scale * 0.03, scale * 0.08);
        ctx.lineTo(tx, scale * 0.26);
        ctx.lineTo(tx + scale * 0.03, scale * 0.08);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(tx - scale * 0.03, scale * 0.64);
        ctx.lineTo(tx, scale * 0.48);
        ctx.lineTo(tx + scale * 0.03, scale * 0.64);
        ctx.fill();
      }
      ctx.restore();

      c.classList.remove('hidden');
      clearTimeout(c._hideTimer);
      c._hideTimer = setTimeout(() => c.classList.add('hidden'), 420);
    }

    triggerShootFace() {
      this.shootGrimTimer = 0.35;
    }

    triggerHitmarker(isHeadshot) {
      const hm = this.elHitmarker;
      hm.classList.remove('hidden', 'headshot');
      if (isHeadshot) hm.classList.add('headshot');
      void hm.offsetWidth;
      clearTimeout(hm._hideTimer);
      hm._hideTimer = setTimeout(() => hm.classList.add('hidden'), isHeadshot ? 260 : 180);
    }

    triggerFireTick() {
      const el = this.fxFireTick;
      el.classList.remove('hidden');
      void el.offsetWidth;
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(() => el.classList.add('hidden'), 300);
      this.hitWinceTimer = 0.25;
    }

    drawDevour(progress) {
      const c = this.devourCanvas;
      if (progress <= 0 || progress >= 1) {
        c.classList.add('hidden');
        return;
      }
      c.classList.remove('hidden');
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      const ctx = this.devourCtx;
      const W = c.width, H = c.height;

      // Blood-drenched dark throat vignette
      const bgAlpha = Math.min(0.95, 0.25 + progress * 0.85);
      const grad = ctx.createRadialGradient(W / 2, H / 2, W * 0.08, W / 2, H / 2, W * 0.7);
      grad.addColorStop(0, `rgba(120, 0, 14, ${(bgAlpha * 0.5).toFixed(2)})`);
      grad.addColorStop(1, `rgba(10, 0, 3, ${bgAlpha.toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Massive upper & lower monster jaws slamming shut!
      const biteCurve = Math.sin(Math.min(1, progress * 1.15) * Math.PI * 0.5);
      const jawClose = biteCurve * (H * 0.46);
      const teethCount = 9;
      const toothW = W / teethCount;

      ctx.fillStyle = '#0c0204';
      // Upper gum + jagged fangs
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, jawClose);
      for (let i = teethCount - 1; i >= 0; i--) {
        const tx = i * toothW;
        ctx.lineTo(tx + toothW * 0.5, jawClose + 95);
        ctx.lineTo(tx, jawClose);
      }
      ctx.closePath();
      ctx.fill();

      // White/bloody upper fangs outline
      ctx.fillStyle = '#d9cdd0';
      for (let i = 0; i < teethCount; i++) {
        const tx = i * toothW;
        ctx.beginPath();
        ctx.moveTo(tx + toothW * 0.14, jawClose - 4);
        ctx.lineTo(tx + toothW * 0.5, jawClose + 92);
        ctx.lineTo(tx + toothW * 0.86, jawClose - 4);
        ctx.closePath();
        ctx.fill();
      }

      // Lower gum + jagged fangs
      const lowY = H - jawClose;
      ctx.fillStyle = '#0c0204';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(W, H);
      ctx.lineTo(W, lowY);
      for (let i = teethCount - 1; i >= 0; i--) {
        const tx = i * toothW;
        ctx.lineTo(tx + toothW * 0.5, lowY - 95);
        ctx.lineTo(tx, lowY);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d9cdd0';
      for (let i = 0; i < teethCount; i++) {
        const tx = i * toothW;
        ctx.beginPath();
        ctx.moveTo(tx + toothW * 0.14, lowY + 4);
        ctx.lineTo(tx + toothW * 0.5, lowY - 92);
        ctx.lineTo(tx + toothW * 0.86, lowY + 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    showBanner(icon, text, duration = 2.0) {
      this.elBannerIcon.textContent = icon;
      this.elBannerText.textContent = text;
      this.elBanner.classList.remove('hidden');
      this.bannerTimer = duration;
    }

    addScorePopup(text) {
      const div = document.createElement('div');
      div.className = 'score-popup';
      div.textContent = text;
      this.elPopups.appendChild(div);
      setTimeout(() => div.remove(), 1150);
    }

    formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      const tenths = Math.floor((sec * 10) % 10);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
    }

    update(dt, state) {
      if (this.hitWinceTimer > 0) this.hitWinceTimer -= dt;
      if (this.shootGrimTimer > 0) this.shootGrimTimer -= dt;
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) this.elBanner.classList.add('hidden');
      }

      // Top-Right: Time & Score + Best Records underneath
      this.elTime.textContent = this.formatTime(state.elapsed);
      this.elScore.textContent = Math.floor(state.score).toLocaleString();
      const dispBestTime = Math.max(state.bestTime || 0, state.elapsed);
      const dispBestScore = Math.max(state.bestScore || 0, Math.floor(state.score));
      this.elBestTime.textContent = this.formatTime(dispBestTime);
      this.elBestScore.textContent = dispBestScore.toLocaleString();
      const isNew = (state.elapsed > (state.bestTime || 0) && state.bestTime > 0) ||
                    (Math.floor(state.score) > (state.bestScore || 0) && state.bestScore > 0);
      this.elBestBox.classList.toggle('new-record', isNew);

      // Bottom-Left: HP / Stamina numbers + Split Outer Ring + Live Portrait
      this.elHpNum.textContent = Math.max(0, Math.ceil(state.hp));
      this.elStamNum.textContent = Math.max(0, Math.round(state.stamina));
      this._drawVitalRing(state.hp / state.maxHp, state.stamina / state.maxStamina, state.sprinting);
      this._drawPortrait(state);

      // Bottom-Right: Shield, Weapon, Chaser Distance
      this.elShieldBadge.classList.toggle('hidden', !state.hasShield);

      this.elCrosshair.classList.remove('hidden');
      if (state.activeWeapon === 'bazooka' && state.bazookaAmmo > 0) {
        this.elWeaponIcon.textContent = '🚀';
        this.elWeaponName.textContent = '바주카';
        this.elWeaponAmmo.textContent = `x${state.bazookaAmmo}`;
        this.elCrosshair.classList.remove('bare');
      } else if (state.activeWeapon === 'pistol' && state.pistolAmmo > 0) {
        this.elWeaponIcon.textContent = '🔫';
        this.elWeaponName.textContent = '권총';
        this.elWeaponAmmo.textContent = `x${state.pistolAmmo}`;
        this.elCrosshair.classList.remove('bare');
      } else {
        this.elWeaponIcon.textContent = '✊';
        this.elWeaponName.textContent = '맨손';
        this.elWeaponAmmo.textContent = '';
        this.elCrosshair.classList.add('bare');
      }

      this.elFpsHint.classList.toggle('hidden', !!state.pointerLocked);

      this.elChaserDist.textContent = `${state.chaserDist.toFixed(1)}m`;
      this.elChaserPill.classList.toggle('danger', state.chaserDist < 7.5 && state.iceTimer <= 0);

      // Fork hint
      if (state.forkHint) {
        this.elForkHint.textContent = state.forkHint;
        this.elForkHint.classList.remove('hidden');
      } else {
        this.elForkHint.classList.add('hidden');
      }

      // Screen Tints (Ice, Time Slow, Low HP Heartbeat Red Border, Chaser Danger Vignette)
      this.fxIce.classList.toggle('hidden', state.iceTimer <= 0);
      this.fxTimeSlow.classList.toggle('hidden', state.clockTimer <= 0);

      // Smooth fade-in / fade-out red border synced with low-HP heartbeat!
      this.fxLowHp.style.opacity = state.lowHpGlow ? state.lowHpGlow.toFixed(3) : '0';

      const danger = state.iceTimer > 0 ? 0 : Math.max(0, Math.min(1, 1 - (state.chaserDist - 2) / 11));
      const pulse = 0.5 + 0.5 * Math.sin(state.time * (5 + danger * 9));
      const alpha = danger * (0.28 + pulse * 0.25);
      this.fxDanger.style.background = `radial-gradient(circle at center, transparent 44%, rgba(160, 0, 22, ${alpha.toFixed(3)}) 100%)`;

      // Top-Center: Timed Effects (Ice, Clock, Vision Obstruction)
      this._updateTopCenterTimers(state);

      // Vision Obstruction, Fire Burn & Poison Gas overlays
      this._drawVisionObstruction(state.visionStacks, state.time);
      this._drawFireBurn(state.fireTimer || 0, state.time);
      this._drawPoisonGas(state.gasTimer || 0, state.time);
    }

    _drawVitalRing(hpRatio, stamRatio, sprinting) {
      const ctx = this.ringCtx;
      const w = this.ringCanvas.width;
      const h = this.ringCanvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const r = 64;
      ctx.clearRect(0, 0, w, h);

      // Background track left (HP) & right (Stamina)
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';

      // Left semicircle background: 100 deg -> 260 deg
      const leftStart = Math.PI * 0.56;
      const leftEnd = Math.PI * 1.44;
      ctx.strokeStyle = 'rgba(255, 50, 75, 0.18)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, leftStart, leftEnd, false);
      ctx.stroke();

      // Right semicircle background: 80 deg -> -80 deg (counter-clockwise)
      const rightStart = Math.PI * 0.44;
      const rightEnd = -Math.PI * 0.44;
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.18)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, rightStart, rightEnd, true);
      ctx.stroke();

      // HP Fill (Left side, bottom-up clockwise)
      const clampedHp = Math.max(0, Math.min(1, hpRatio));
      if (clampedHp > 0) {
        const fillEnd = leftStart + (leftEnd - leftStart) * clampedHp;
        ctx.strokeStyle = clampedHp < 0.3 ? '#ff2e4c' : '#ff5268';
        ctx.shadowColor = 'rgba(255, 55, 85, 0.65)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, r, leftStart, fillEnd, false);
        ctx.stroke();
      }

      // Stamina Fill (Right side, bottom-up counter-clockwise)
      const clampedStam = Math.max(0, Math.min(1, stamRatio));
      if (clampedStam > 0) {
        const fillEnd = rightStart + (rightEnd - rightStart) * clampedStam;
        ctx.strokeStyle = clampedStam < 0.2 ? '#f59e0b' : (sprinting ? '#38bdf8' : '#2dd4bf');
        ctx.shadowColor = sprinting ? 'rgba(56, 189, 248, 0.7)' : 'rgba(45, 212, 191, 0.6)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, r, rightStart, fillEnd, true);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }

    _drawPortrait(state) {
      const ctx = this.portCtx;
      const w = this.portCanvas.width;
      const h = this.portCanvas.height;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Circular backdrop tint based on status
      const panic = state.chaserDist < 8.0 || state.hp < 35;
      const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 52);
      if (state.hp <= 0) {
        bgGrad.addColorStop(0, '#3a1018');
        bgGrad.addColorStop(1, '#120508');
      } else if (state.iceTimer > 0) {
        bgGrad.addColorStop(0, '#163b4d');
        bgGrad.addColorStop(1, '#091922');
      } else if (panic) {
        bgGrad.addColorStop(0, '#46121f');
        bgGrad.addColorStop(1, '#17070d');
      } else {
        bgGrad.addColorStop(0, '#2a2238');
        bgGrad.addColorStop(1, '#110d18');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle tremble offset when terrified or sprinting
      const shakeAmt = panic ? 1.8 : (state.sprinting ? 0.9 : 0.3);
      const sx = (Math.sin(state.time * 28) * shakeAmt);
      const sy = (Math.cos(state.time * 22) * shakeAmt);

      ctx.save();
      ctx.translate(cx + sx, cy + sy + 4);

      // Jacket / Collar
      ctx.fillStyle = '#2d3748';
      ctx.beginPath();
      ctx.ellipse(0, 42, 34, 22, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Head / Face
      ctx.fillStyle = state.hp < 30 ? '#d8b7b0' : '#ecc8b4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = '#1b1824';
      ctx.beginPath();
      ctx.arc(0, -8, 25, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(22, -4);
      ctx.quadraticCurveTo(8, -17, -6, -12);
      ctx.quadraticCurveTo(-16, -18, -23, -2);
      ctx.closePath();
      ctx.fill();

      // Eyes & Brows
      if (state.hp <= 0) {
        // Dead X eyes
        ctx.strokeStyle = '#1a1218';
        ctx.lineWidth = 2.6;
        [-9, 9].forEach((ex) => {
          ctx.beginPath();
          ctx.moveTo(ex - 4, -5); ctx.lineTo(ex + 4, 3);
          ctx.moveTo(ex + 4, -5); ctx.lineTo(ex - 4, 3);
          ctx.stroke();
        });
      } else if (this.hitWinceTimer > 0) {
        // Wincing >< eyes
        ctx.strokeStyle = '#1a1218';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-13, -5); ctx.lineTo(-6, -1); ctx.lineTo(-13, 3);
        ctx.moveTo(13, -5); ctx.lineTo(6, -1); ctx.lineTo(13, 3);
        ctx.stroke();
      } else {
        // Expressive eyes
        const eyeOpen = panic ? 6.5 : 5.2;
        [-9, 9].forEach((ex) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ex, -1, 5.2, eyeOpen, 0, 0, Math.PI * 2);
          ctx.fill();

          // Pupil darting slightly
          const px = Math.sin(state.time * 4.5) * (panic ? 1.5 : 0.6);
          ctx.fillStyle = '#14111c';
          ctx.beginPath();
          ctx.arc(ex + px, -1, panic ? 2.1 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        });

        // Eyebrows
        ctx.strokeStyle = '#1b1824';
        ctx.lineWidth = 2.2;
        if (this.shootGrimTimer > 0) {
          // Determined angled brows
          ctx.beginPath();
          ctx.moveTo(-15, -10); ctx.lineTo(-4, -7);
          ctx.moveTo(15, -10); ctx.lineTo(4, -7);
          ctx.stroke();
        } else {
          // Scared raised brows
          ctx.beginPath();
          ctx.moveTo(-14, -9); ctx.quadraticCurveTo(-9, -13, -4, -10);
          ctx.moveTo(14, -9); ctx.quadraticCurveTo(9, -13, 4, -10);
          ctx.stroke();
        }
      }

      // Mouth
      ctx.strokeStyle = '#5c282e';
      ctx.fillStyle = '#381218';
      ctx.lineWidth = 2;
      if (this.hitWinceTimer > 0 || panic) {
        // Scared / gasping mouth
        ctx.beginPath();
        ctx.ellipse(0, 14, 6.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.shootGrimTimer > 0) {
        ctx.beginPath();
        ctx.moveTo(-6, 13); ctx.lineTo(6, 12);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 16, 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }

      // Sweat drop when scared or low stamina
      if (panic || state.stamina < 35) {
        const dropY = -12 + ((state.time * 18) % 14);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(17, dropY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scratch mark when low HP
      if (state.hp < 50) {
        ctx.strokeStyle = 'rgba(200, 20, 40, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-15, 5); ctx.lineTo(-7, 13);
        ctx.moveTo(-12, 3); ctx.lineTo(-4, 11);
        ctx.stroke();
      }

      ctx.restore();
    }

    _updateTopCenterTimers(state) {
      // Only timed items & vision obstruction:
      // 1. Ice (하늘색 얼음)
      // 2. Clock (보라색 시계)
      // 3. Vision Obstruction (시야 방해 - expands sideways proportionally when overlapped!)
      const activeList = [];
      if (state.iceTimer > 0) {
        activeList.push({
          key: 'ice',
          icon: '❄️',
          label: '추격자 빙결',
          color: '#38bdf8',
          ratio: state.iceTimer / state.iceMax,
          sec: state.iceTimer
        });
      }
      if (state.clockTimer > 0) {
        activeList.push({
          key: 'clock',
          icon: '⏱️',
          label: '시간 감속',
          color: '#c084fc',
          ratio: state.clockTimer / state.clockMax,
          sec: state.clockTimer
        });
      }

      const vStacks = state.visionStacks;
      const sig = activeList.map((a) => a.key).join('|') + '|V:' + vStacks.length;

      if (sig !== this._lastCenterKey) {
        this._lastCenterKey = sig;
        this.elTopCenter.innerHTML = '';
        this._gaugeRefs = {};

        for (const item of activeList) {
          const card = document.createElement('div');
          card.className = 'timed-gauge-card';
          const c = document.createElement('canvas');
          c.width = 56;
          c.height = 56;
          const secEl = document.createElement('div');
          secEl.className = 'timed-gauge-sec';
          const lbl = document.createElement('div');
          lbl.className = 'timed-gauge-label';
          lbl.textContent = item.label;
          card.appendChild(c);
          card.appendChild(secEl);
          card.appendChild(lbl);
          this.elTopCenter.appendChild(card);
          this._gaugeRefs[item.key] = { canvas: c, secEl, color: item.color, icon: item.icon };
        }

        if (vStacks.length > 0) {
          // Sideways expanding gauge for Vision Obstruction!
          const count = vStacks.length;
          const w = 64 + (count - 1) * 44;
          const card = document.createElement('div');
          card.className = 'timed-gauge-card';
          card.style.width = `${w + 18}px`;
          const c = document.createElement('canvas');
          c.width = w;
          c.height = 56;
          const lbl = document.createElement('div');
          lbl.className = 'timed-gauge-label';
          lbl.style.color = '#ff8fa3';
          lbl.textContent = count > 1 ? `시야 방해 x${count}` : '시야 방해';
          card.appendChild(c);
          card.appendChild(lbl);
          this.elTopCenter.appendChild(card);
          this._gaugeRefs.vision = { canvas: c, count };
        }
      }

      // Draw circular gauges every frame
      for (const item of activeList) {
        const ref = this._gaugeRefs[item.key];
        if (!ref) continue;
        const ctx = ref.canvas.getContext('2d');
        const cx = 28, cy = 28, r = 21;
        ctx.clearRect(0, 0, 56, 56);

        // BG ring
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Remaining arc (shrinking clockwise)
        const start = -Math.PI / 2;
        const end = start + Math.PI * 2 * Math.max(0, Math.min(1, item.ratio));
        ctx.strokeStyle = item.color;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, r, start, end);
        ctx.stroke();

        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.icon, cx, cy - 2);
        ref.secEl.textContent = `${item.sec.toFixed(1)}s`;
      }

      // Draw expandable Vision Obstruction gauge
      if (vStacks.length > 0 && this._gaugeRefs.vision) {
        const ref = this._gaugeRefs.vision;
        const c = ref.canvas;
        const ctx = c.getContext('2d');
        const W = c.width;
        const H = c.height;
        ctx.clearRect(0, 0, W, H);

        if (vStacks.length === 1) {
          const st = vStacks[0];
          const cx = W / 2, cy = 28, r = 21;
          ctx.lineWidth = 5;
          ctx.strokeStyle = 'rgba(255, 65, 95, 0.2)';
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          const ratio = Math.max(0, st.remaining / st.duration);
          ctx.strokeStyle = '#ff3b5c';
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          ctx.stroke();

          ctx.font = '17px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👁️', cx, cy);
        } else {
          // Overlapped! Divide proportionally & expand horizontally
          const totalRem = vStacks.reduce((s, x) => s + x.remaining, 0) || 1;
          let curX = 4;
          const usableW = W - 8;
          vStacks.forEach((st, idx) => {
            const prop = st.remaining / totalRem;
            const segW = Math.max(26, usableW * prop - 4);
            const cx = curX + segW / 2;
            const cy = 28;
            const r = Math.min(18, segW / 2 - 2);

            ctx.lineWidth = 4.5;
            ctx.strokeStyle = 'rgba(255, 65, 95, 0.22)';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();

            const ratio = Math.max(0, st.remaining / st.duration);
            ctx.strokeStyle = idx % 2 === 0 ? '#ff3b5c' : '#ff758f';
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
            ctx.stroke();

            ctx.font = '11px Consolas, monospace';
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${st.remaining.toFixed(1)}`, cx, cy);

            curX += segW + 4;
          });
        }
      }
    }

    _drawVisionObstruction(visionStacks, time) {
      const c = this.visionCanvas;
      if (c.width !== window.innerWidth || c.height !== window.innerHeight) {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
      }
      const ctx = this.visionCtx;
      ctx.clearRect(0, 0, c.width, c.height);
      if (visionStacks.length === 0) return;

      const W = c.width;
      const H = c.height;
      const maxRatio = Math.max(...visionStacks.map((s) => s.remaining / s.duration));
      const intensity = Math.min(1.0, (0.68 + (visionStacks.length - 1) * 0.22) * (0.45 + 0.55 * maxRatio));

      // Much darker pitch-black & blood-ink shroud so vision obstruction feels truly oppressive
      const grad = ctx.createRadialGradient(W / 2, H / 2, W * (0.12 - 0.04 * Math.min(2, visionStacks.length)), W / 2, H / 2, W * 0.56);
      grad.addColorStop(0, `rgba(4, 0, 3, ${(intensity * 0.62).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(6, 0, 4, ${(intensity * 0.88).toFixed(3)})`);
      grad.addColorStop(1, `rgba(3, 0, 2, ${(Math.min(0.98, intensity * 0.98)).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Ghostly claw slashes & creepy eyes/handprints
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, intensity * 0.9);
      ctx.strokeStyle = '#6e0717';
      ctx.lineCap = 'round';
      for (let k = 0; k < Math.min(3, visionStacks.length); k++) {
        const ox = W * (0.28 + k * 0.22) + Math.sin(time * 5 + k) * 10;
        const oy = H * (0.34 + (k % 2) * 0.16);
        for (let s = -1; s <= 1; s++) {
          ctx.lineWidth = 7 + k * 2;
          ctx.beginPath();
          ctx.moveTo(ox + s * 28 - 40, oy - 75);
          ctx.quadraticCurveTo(ox + s * 22, oy, ox + s * 32 + 45, oy + 85);
          ctx.stroke();
        }
      }

      // Faint static / creepy phantom eyes flicker
      if (Math.sin(time * 19) > 0.2) {
        ctx.fillStyle = `rgba(255, 30, 50, ${(intensity * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(W * 0.44, H * 0.42, 16, 7, -0.1, 0, Math.PI * 2);
        ctx.ellipse(W * 0.56, H * 0.42, 16, 7, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawFireBurn(fireTimer, time) {
      const c = this.fireCanvas;
      if (c.width !== window.innerWidth || c.height !== window.innerHeight) {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
      }
      const ctx = this.fireCtx;
      ctx.clearRect(0, 0, c.width, c.height);
      if (fireTimer <= 0) return;

      const W = c.width, H = c.height;
      const strength = Math.min(1, fireTimer / 1.2);

      // Fiery orange-red heat glow around screen edges
      const edgeGrad = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.22, W / 2, H * 0.5, W * 0.68);
      edgeGrad.addColorStop(0, 'rgba(255, 90, 0, 0)');
      edgeGrad.addColorStop(0.7, `rgba(255, 75, 10, ${(0.22 * strength).toFixed(3)})`);
      edgeGrad.addColorStop(1, `rgba(220, 25, 0, ${(0.58 * strength).toFixed(3)})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, W, H);

      // Animated rising tongues of flame along bottom & sides
      ctx.save();
      const flames = 22;
      for (let i = 0; i < flames; i++) {
        const x = (i / (flames - 1)) * W + Math.sin(time * 9 + i * 1.7) * 18;
        const fh = (75 + (i % 3) * 38 + Math.sin(time * 14 + i * 2.3) * 28) * strength;
        const fw = 36 + (i % 2) * 16;

        const g = ctx.createLinearGradient(x, H, x, H - fh);
        g.addColorStop(0, `rgba(255, 50, 0, ${(0.85 * strength).toFixed(2)})`);
        g.addColorStop(0.55, `rgba(255, 145, 15, ${(0.58 * strength).toFixed(2)})`);
        g.addColorStop(1, 'rgba(255, 230, 80, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - fw, H);
        ctx.quadraticCurveTo(x - fw * 0.3, H - fh * 0.55, x + Math.sin(time * 17 + i) * 12, H - fh);
        ctx.quadraticCurveTo(x + fw * 0.3, H - fh * 0.55, x + fw, H);
        ctx.closePath();
        ctx.fill();
      }

      // Floating glowing ember sparks
      for (let s = 0; s < 18; s++) {
        const progress = ((time * (0.7 + (s % 4) * 0.22) + s * 0.17) % 1);
        const ex = ((s * 97) % W) + Math.sin(time * 6 + s) * 28;
        const ey = H - progress * H * 0.72;
        ctx.fillStyle = `rgba(255, 200, 60, ${((1 - progress) * 0.85 * strength).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 + (s % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawPoisonGas(gasTimer, time) {
      const c = this.gasCanvas;
      if (c.width !== window.innerWidth || c.height !== window.innerHeight) {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
      }
      const ctx = this.gasCtx;
      ctx.clearRect(0, 0, c.width, c.height);
      if (gasTimer <= 0) return;

      const W = c.width, H = c.height;
      const strength = Math.min(1, gasTimer / 1.3);

      // Toxic green fog vignette
      const grad = ctx.createRadialGradient(W / 2, H / 2, W * 0.16, W / 2, H / 2, W * 0.65);
      grad.addColorStop(0, `rgba(25, 130, 45, ${(0.18 * strength).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(35, 165, 55, ${(0.38 * strength).toFixed(3)})`);
      grad.addColorStop(1, `rgba(12, 75, 22, ${(0.72 * strength).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Swirling drifting green toxic gas puffs
      ctx.save();
      for (let i = 0; i < 10; i++) {
        const px = ((i * 0.13 + time * (0.04 + (i % 3) * 0.02)) % 1.2 - 0.1) * W;
        const py = H * (0.18 + (i % 5) * 0.16) + Math.sin(time * 2.2 + i) * 35;
        const r = Math.min(W, H) * (0.14 + (i % 3) * 0.05);
        const cg = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
        cg.addColorStop(0, `rgba(80, 235, 95, ${(0.24 * strength).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(30, 140, 45, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  window.HorrorHUD = HorrorHUD;
})();

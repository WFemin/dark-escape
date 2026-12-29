(function () {
  class HorrorAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.ambientGain = null;
      this.ambientFilter = null;
      this.ambientOsc1 = null;
      this.ambientOsc2 = null;
      this.noiseBuffer = null;
      this.heartbeatTimer = 0;
      this.growlTimer = 0;
      this.started = false;
      this.bgmEnabled = true;
      this.sfxEnabled = true;
    }

    setBgmEnabled(enabled) {
      this.bgmEnabled = !!enabled;
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.32 : 0.0, this.ctx.currentTime, 0.06);
      }
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = !!enabled;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 1.0 : 0.0, this.ctx.currentTime, 0.04);
      }
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.68;
      this.master.connect(this.ctx.destination);

      // Separate BGM and SFX buses
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? 0.32 : 0.0;
      this.bgmGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 1.0 : 0.0;
      this.sfxGain.connect(this.master);

      // Shared white noise buffer (1.5s)
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this._startCreepyBGM();
      this._startChaserBuzz();
      this.started = true;
    }

    _startCreepyBGM() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Eerie minor/diminished dark horror pad + slow ghostly LFO
      const bgFilter = this.ctx.createBiquadFilter();
      bgFilter.type = 'lowpass';
      bgFilter.frequency.value = 340;
      bgFilter.connect(this.bgmGain);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(bgFilter.frequency);
      lfo.start();

      // Deep eerie chord: A1 (55), C2 (65.4), Eb2 (77.8), eerie high shimmer (220.5)
      [
        { freq: 55, type: 'triangle', vol: 0.42 },
        { freq: 65.4, type: 'sine', vol: 0.32 },
        { freq: 77.8, type: 'sine', vol: 0.24 },
        { freq: 220.4, type: 'sine', vol: 0.09 }
      ].forEach((layer) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = layer.type;
        osc.frequency.setValueAtTime(layer.freq, now);
        g.gain.value = layer.vol;
        osc.connect(g);
        g.connect(bgFilter);
        osc.start();
      });
    }

    _startChaserBuzz() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Chaser monster buzzing is routed to sfxGain (NOT bgmGain)
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.0;
      this.ambientGain.connect(this.sfxGain);

      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.value = 110;
      this.ambientFilter.connect(this.ambientGain);

      this.ambientOsc1 = this.ctx.createOscillator();
      this.ambientOsc1.type = 'sawtooth';
      this.ambientOsc1.frequency.setValueAtTime(48, now);
      this.ambientOsc1.connect(this.ambientFilter);
      this.ambientOsc1.start();

      this.ambientOsc2 = this.ctx.createOscillator();
      this.ambientOsc2.type = 'sawtooth';
      this.ambientOsc2.frequency.setValueAtTime(72.5, now);
      this.ambientOsc2.connect(this.ambientFilter);
      this.ambientOsc2.start();
    }

    setPaused(paused) {
      if (!this.ctx) return;
      if (paused) {
        if (this.ambientGain) this.ambientGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.05);
        if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.14 : 0.0, this.ctx.currentTime, 0.08);
      } else {
        if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.32 : 0.0, this.ctx.currentTime, 0.08);
      }
    }

    updateChaserPresence(dt, chaserDist, frozen, timeSlow, isPlaying) {
      if (!this.ctx) return;
      if (!isPlaying) {
        if (this.ambientGain) {
          this.ambientGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.1);
        }
        return;
      }

      // Starts slightly earlier (19.0m), grows gently, then intensely as monster gets right behind!
      const rawProx = Math.max(0, Math.min(1, (19.0 - chaserDist) / 17.5));
      const buzzLevel = frozen ? 0.0 : Math.pow(rawProx, 2.15) * 0.44;
      const filterFreq = 95 + Math.pow(rawProx, 1.6) * 560;

      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(buzzLevel, this.ctx.currentTime, 0.12);
      }
      if (this.ambientFilter) {
        this.ambientFilter.frequency.setTargetAtTime(timeSlow ? filterFreq * 0.65 : filterFreq, this.ctx.currentTime, 0.12);
      }

      // Duck BGM slightly when chaser buzz dominates, restore when far
      if (this.bgmGain) {
        const targetBgm = this.bgmEnabled ? (0.34 - rawProx * 0.14) : 0.0;
        this.bgmGain.gain.setTargetAtTime(targetBgm, this.ctx.currentTime, 0.2);
      }

      if (frozen) return;

      const danger = Math.max(0, Math.min(1, 1 - (chaserDist - 1.5) / 15.0));
      const interval = Math.max(0.32, 1.08 - danger * 0.72);
      this.heartbeatTimer += dt;
      if (this.heartbeatTimer >= interval && danger > 0.14) {
        this.heartbeatTimer = 0;
        this._playHeartbeat(0.11 + danger * 0.34);
      }

      this.growlTimer -= dt;
      if (this.growlTimer <= 0) {
        this.growlTimer = 2.5 - danger * 1.35 + Math.random() * 1.2;
        if (danger > 0.12) {
          this._playChaserGrowl(0.06 + danger * 0.28, timeSlow ? 0.65 : 1.0);
        }
      }
    }

    playLowHpBeat(intensity = 1.0) {
      if (!this.ctx) return;
      this._playHeartbeat(0.28 + 0.34 * intensity);
    }

    playPanting() {
      if (!this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      [0, 0.22].forEach((offset, idx) => {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(idx === 0 ? 780 : 540, now + offset);
        bp.frequency.linearRampToValueAtTime(idx === 0 ? 1100 : 380, now + offset + 0.17);
        bp.Q.value = 2.2;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.22, now + offset + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now + offset, Math.random() * 0.4, 0.22);
      });
    }

    playVoidFall() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.85);
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.9);
    }

    playJumpscare() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Sudden dissonant shriek chord + static blast
      [290, 415, 620, 930].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.42);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.46);
      });

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.42, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      src.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0, 0.4);
    }

    playLavaBurn() {
      if (!this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(1600, now);
      hp.frequency.exponentialRampToValueAtTime(520, now + 0.45);
      hp.Q.value = 1.4;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      src.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, 0, 0.5);
    }

    playDemonRoar() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [85, 128].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.48, now + 0.65);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, now);
        lp.frequency.exponentialRampToValueAtTime(220, now + 0.65);

        g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.7);
      });
    }

    playHeadshot() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Crisp CoD-style metallic ping + crunch
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1680, now);
      osc.frequency.exponentialRampToValueAtTime(2450, now + 0.05);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    playBodyHit() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playFireTick() {
      if (!this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1900, now);
      bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random() * 0.5, 0.15);
    }

    playDevour() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Terrifying roaring lunge + two visceral jaw crunches
      [110, 165, 240].forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.36, now + 0.85);
        g.gain.setValueAtTime(0.26, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.9);
      });

      [0.12, 0.44].forEach((offset) => {
        if (!this.noiseBuffer) return;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(950, now + offset);
        lp.frequency.exponentialRampToValueAtTime(160, now + offset + 0.22);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.5, now + offset);
        ng.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.24);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(now + offset, 0, 0.25);
      });
    }

    playGasSpread() {
      if (!this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now);
      bp.frequency.exponentialRampToValueAtTime(750, now + 0.6);
      bp.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, 0, 0.64);
    }

    playCough() {
      if (!this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      // Double cough: "콜록! 콜록!"
      [0, 0.22].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(165, now + offset);
        osc.frequency.exponentialRampToValueAtTime(88, now + offset + 0.13);
        og.gain.setValueAtTime(0.16, now + offset);
        og.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(og);
        og.connect(this.sfxGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(920, now + offset);
        bp.frequency.exponentialRampToValueAtTime(420, now + offset + 0.14);
        bp.Q.value = 1.6;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.28, now + offset);
        ng.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(now + offset, Math.random() * 0.4, 0.16);
      });
    }

    _playHeartbeat(vol) {
      const now = this.ctx.currentTime;
      [0, 0.13].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.12);
        g.gain.setValueAtTime(vol * (idx === 0 ? 1 : 0.7), now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
    }

    _playChaserGrowl(vol, pitchScale = 1) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime((75 + Math.random() * 25) * pitchScale, now);
      osc.frequency.linearRampToValueAtTime((52 + Math.random() * 18) * pitchScale, now + 0.65);

      lfo.type = 'sine';
      lfo.frequency.value = 18;
      lfoGain.gain.value = 18;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'bandpass';
      filter.frequency.value = 260 * pitchScale;
      filter.Q.value = 2.5;

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.72);
      lfo.stop(now + 0.72);
    }

    playFootstep(sprinting) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = sprinting ? 480 : 340;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(sprinting ? 0.18 : 0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random() * 0.4, 0.09);
    }

    playJump() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    playSlide() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.45);
      filter.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      src.start(now, 0, 0.48);
    }

    playDamage() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.31);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0.1, 0.2);
    }

    playVisionInterference() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.65);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.7);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.26, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0, 0.56);
    }

    playPathDistortion() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.75);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 0.75);
      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.8);
    }

    playTerrorGaze() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [220, 233, 311].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 0.9);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.95);
      });
    }

    playShieldBlock() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [660, 990, 1320].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + i * 0.04 + 0.18);
        g.gain.setValueAtTime(0.22, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.22);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.24);
      });
    }

    playItemPickup(type) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const playTone = (f1, f2, dur, wave = 'sine', delay = 0, vol = 0.22) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(f1, now + delay);
        osc.frequency.exponentialRampToValueAtTime(f2, now + delay + dur);
        g.gain.setValueAtTime(vol, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      if (type === 'stamina') {
        playTone(440, 880, 0.14, 'triangle', 0, 0.2);
        playTone(660, 1180, 0.16, 'triangle', 0.07, 0.18);
      } else if (type === 'heart') {
        playTone(330, 440, 0.16, 'sine', 0, 0.24);
        playTone(440, 660, 0.22, 'sine', 0.09, 0.22);
      } else if (type === 'clock') {
        playTone(680, 210, 0.45, 'triangle', 0, 0.28);
        playTone(510, 155, 0.45, 'sine', 0.08, 0.22);
      } else if (type === 'shield') {
        playTone(520, 780, 0.18, 'sine', 0, 0.22);
        playTone(780, 1040, 0.24, 'triangle', 0.08, 0.2);
      } else if (type === 'ice') {
        playTone(1200, 1850, 0.18, 'sine', 0, 0.2);
        playTone(1500, 920, 0.28, 'triangle', 0.08, 0.2);
      } else if (type === 'pistol' || type === 'bazooka') {
        playTone(220, 340, 0.09, 'square', 0, 0.16);
        playTone(420, 620, 0.12, 'triangle', 0.07, 0.2);
      }
    }

    playPistolShot() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.14);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.4, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      src.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0, 0.15);
    }

    playBazookaFire() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.35);
      g.gain.setValueAtTime(0.48, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.4);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 550;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.34, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0, 0.38);
    }

    playExplosion() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(22, now + 0.65);
      g.gain.setValueAtTime(0.65, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.7);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + 0.65);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0, 0.66);
    }

    playWeaponDiscard() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);
      g.gain.setValueAtTime(0.16, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + 0.12);
      osc.stop(now + 0.28);
    }

    playMonsterKill() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.28);
      g.gain.setValueAtTime(0.26, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.32);
    }

    playGameOver() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [180, 135, 92].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.18);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + i * 0.18 + 0.55);
        g.gain.setValueAtTime(0.3, now + i * 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.58);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 0.6);
      });
    }
  }

  window.HorrorAudio = new HorrorAudio();
})();

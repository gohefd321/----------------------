// ===== 동균전기 - 사운드 이펙트 시스템 (Web Audio API) =====
// v0.4.0 - 외부 파일 없이 순수 톤 합성

const SFX = {
    ctx: null,
    enabled: true,
    volume: 0.3,

    init() {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch (e) { this.enabled = false; }
    },

    _ensure() {
        if (!this.ctx) this.init();
        if (this.ctx?.state === 'suspended') this.ctx.resume();
    },

    _tone(freq, dur, type = 'sine', vol = 1) {
        if (!this.enabled || !this.ctx) return;
        this._ensure();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = this.volume * vol;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + dur);
    },

    _noise(dur, vol = 0.3) {
        if (!this.enabled || !this.ctx) return;
        this._ensure();
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = this.volume * vol;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
    },

    // === 사운드 프리셋 ===
    play(id) {
        if (!this.enabled) return;
        switch (id) {
            case 'click':
                this._tone(800, 0.05, 'square', 0.2);
                break;
            case 'tab':
                this._tone(600, 0.06, 'sine', 0.15);
                setTimeout(() => this._tone(900, 0.06, 'sine', 0.15), 40);
                break;
            case 'research':
                this._tone(523, 0.12, 'sine', 0.3);
                setTimeout(() => this._tone(659, 0.12, 'sine', 0.3), 100);
                setTimeout(() => this._tone(784, 0.2, 'sine', 0.3), 200);
                break;
            case 'build':
                this._tone(200, 0.1, 'square', 0.2);
                setTimeout(() => this._tone(300, 0.1, 'square', 0.2), 80);
                setTimeout(() => this._tone(400, 0.15, 'square', 0.25), 160);
                break;
            case 'accident':
                this._tone(200, 0.5, 'sawtooth', 0.4);
                this._noise(0.3, 0.2);
                break;
            case 'alarm':
                for (let i = 0; i < 3; i++) {
                    setTimeout(() => {
                        this._tone(880, 0.15, 'square', 0.35);
                        setTimeout(() => this._tone(440, 0.15, 'square', 0.35), 150);
                    }, i * 300);
                }
                break;
            case 'event':
                this._tone(440, 0.08, 'triangle', 0.2);
                setTimeout(() => this._tone(660, 0.1, 'triangle', 0.25), 60);
                break;
            case 'gameover':
                this._tone(440, 0.3, 'sawtooth', 0.3);
                setTimeout(() => this._tone(330, 0.3, 'sawtooth', 0.3), 250);
                setTimeout(() => this._tone(220, 0.5, 'sawtooth', 0.4), 500);
                break;
            case 'victory':
                [523, 659, 784, 1047].forEach((f, i) =>
                    setTimeout(() => this._tone(f, 0.2, 'sine', 0.3), i * 150));
                break;
            case 'save':
                this._tone(1000, 0.08, 'sine', 0.2);
                setTimeout(() => this._tone(1200, 0.1, 'sine', 0.2), 60);
                break;
            case 'minigame':
                this._tone(660, 0.06, 'triangle', 0.2);
                setTimeout(() => this._tone(880, 0.08, 'triangle', 0.25), 50);
                break;
            case 'correct':
                this._tone(880, 0.1, 'sine', 0.25);
                setTimeout(() => this._tone(1100, 0.15, 'sine', 0.3), 80);
                break;
            case 'wrong':
                this._tone(300, 0.2, 'square', 0.2);
                break;
            case 'prestige':
                [440, 554, 659, 880, 1047].forEach((f, i) =>
                    setTimeout(() => this._tone(f, 0.25, 'sine', 0.3), i * 120));
                break;
            case 'scandal':
                this._tone(150, 0.4, 'sawtooth', 0.3);
                this._noise(0.2, 0.15);
                setTimeout(() => this._tone(100, 0.3, 'sawtooth', 0.25), 300);
                break;
            case 'news':
                this._tone(700, 0.05, 'sine', 0.15);
                setTimeout(() => this._tone(900, 0.05, 'sine', 0.15), 60);
                setTimeout(() => this._tone(700, 0.05, 'sine', 0.15), 120);
                break;
            case 'warning':
                this._tone(600, 0.1, 'triangle', 0.2);
                setTimeout(() => this._tone(400, 0.15, 'triangle', 0.2), 100);
                break;
            case 'startup':
                [262, 330, 392, 523].forEach((f, i) =>
                    setTimeout(() => this._tone(f, 0.15, 'sine', 0.2), i * 100));
                break;
        }
    },

    toggle() { this.enabled = !this.enabled; return this.enabled; },
    setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); },
};

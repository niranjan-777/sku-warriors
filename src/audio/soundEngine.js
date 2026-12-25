class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicPlaying = false;
    this.sfxEnabled = true;
    this.ttsEnabled = true;
    this.musicEnabled = true;
    this.ttsLang = 'te-IN';
    this.ttsVoiceName = '';
    this.activeAudio = null;
    this.onSubtitle = null;
    this.subtitleTimer = null;
    this.voices = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.onvoiceschanged = () => this.refreshVoices();
    }
  }

  refreshVoices() {
    try {
      this.voices = window.speechSynthesis.getVoices() || [];
    } catch {
      this.voices = [];
    }
    return this.voices;
  }

  getTeluguVoices() {
    const all = this.voices.length ? this.voices : this.refreshVoices();
    return all.filter((v) => /te[-_]?in|telugu/i.test(`${v.lang} ${v.name}`));
  }

  getAllVoices() {
    return this.voices.length ? this.voices : this.refreshVoices();
  }

  applySettings(settings = {}) {
    if (typeof settings.sfxEnabled === 'boolean') this.sfxEnabled = settings.sfxEnabled;
    if (typeof settings.ttsEnabled === 'boolean') this.ttsEnabled = settings.ttsEnabled;
    if (typeof settings.musicEnabled === 'boolean') {
      this.musicEnabled = settings.musicEnabled;
      if (!this.musicEnabled) this.stopMusic();
    }
    if (settings.ttsLang) this.ttsLang = settings.ttsLang;
    if (typeof settings.ttsVoiceName === 'string') this.ttsVoiceName = settings.ttsVoiceName;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.16, delay = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration = 0.09, gainPeak = 0.18, filterFreq = 900) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  playSfx(kind) {
    if (!this.sfxEnabled) return;
    switch (kind) {
      case 'light':
        this.playNoise(0.06, 0.16, 1800);
        this.playTone(280, 95, 0.08, 'square', 0.09);
        break;
      case 'heavy':
        this.playNoise(0.11, 0.24, 1100);
        this.playTone(190, 48, 0.16, 'sawtooth', 0.14);
        break;
      case 'block':
        this.playTone(620, 340, 0.07, 'square', 0.08);
        this.playNoise(0.04, 0.08, 2500);
        break;
      case 'jump':
        this.playTone(180, 420, 0.12, 'sine', 0.09);
        break;
      case 'signature':
        this.playTone(240, 740, 0.18, 'sawtooth', 0.12);
        this.playTone(120, 360, 0.22, 'triangle', 0.11, 0.04);
        this.playNoise(0.14, 0.12, 2200);
        break;
      case 'super':
        this.playTone(120, 680, 0.32, 'sawtooth', 0.16);
        this.playTone(680, 90, 0.45, 'square', 0.12, 0.16);
        this.playNoise(0.32, 0.22, 1600);
        break;
      case 'ko':
        this.playTone(220, 40, 0.55, 'sawtooth', 0.2);
        this.playNoise(0.42, 0.26, 750);
        this.playTone(440, 55, 0.65, 'triangle', 0.14, 0.08);
        break;
      case 'round':
        this.playTone(330, 330, 0.12, 'square', 0.09, 0);
        this.playTone(440, 440, 0.12, 'square', 0.09, 0.14);
        this.playTone(660, 660, 0.24, 'square', 0.11, 0.28);
        break;
      case 'whistle':
        this.playTone(2650, 2820, 0.09, 'sine', 0.11, 0);
        this.playTone(2720, 2580, 0.18, 'sine', 0.12, 0.1);
        this.playNoise(0.22, 0.04, 3400);
        break;
      case 'electric':
        this.playNoise(0.18, 0.22, 3800);
        this.playTone(920, 180, 0.16, 'sawtooth', 0.14, 0);
        this.playTone(1350, 420, 0.14, 'square', 0.1, 0.05);
        break;
      case 'bell':
        this.playTone(880, 875, 0.55, 'sine', 0.16, 0);
        this.playTone(1760, 1740, 0.35, 'triangle', 0.08, 0.01);
        break;
      case 'ui':
        this.playTone(520, 780, 0.06, 'triangle', 0.06);
        break;
      default:
        break;
    }
  }

  emitSubtitle(fighterName, text, duration = 2600) {
    if (!this.onSubtitle || !text) return;
    clearTimeout(this.subtitleTimer);
    this.onSubtitle({ fighterName, text, ts: Date.now() });
    this.subtitleTimer = setTimeout(() => {
      if (this.onSubtitle) this.onSubtitle(null);
    }, duration);
  }

  speakTelugu(text, opts = {}) {
    if (!this.ttsEnabled || !text) return false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = opts.lang || this.ttsLang || 'te-IN';
      utter.rate = Number(opts.rate) || 1.0;
      utter.pitch = Number(opts.pitch) || 1.0;
      utter.volume = 0.95;

      const all = this.getAllVoices();
      const chosen =
        (opts.voiceName && all.find((v) => v.name === opts.voiceName)) ||
        (this.ttsVoiceName && all.find((v) => v.name === this.ttsVoiceName)) ||
        all.find((v) => /^te[-_]?in$/i.test(v.lang)) ||
        all.find((v) => /telugu/i.test(`${v.name} ${v.lang}`)) ||
        all.find((v) => /hi[-_]?in|en[-_]?in/i.test(v.lang));
      if (chosen) utter.voice = chosen;

      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }

  playAudioUrl(url) {
    if (!url) return false;
    try {
      if (this.activeAudio) {
        this.activeAudio.pause();
        this.activeAudio = null;
      }
      const audio = new Audio(url);
      audio.volume = 0.92;
      this.activeAudio = audio;
      audio.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Triggers a fighter's custom audio event (uploaded audio clip OR Telugu TTS).
   */
  triggerFighterEvent(fighter, eventId) {
    if (!fighter) return;
    const entry = fighter.audio?.[eventId];
    if (!entry) return;

    const showText = entry.ttsText?.trim();
    const subtitleEvents = new Set([
      'intro',
      'signature',
      'super',
      'win',
      'round_start',
      'fight_call',
      'super_react',
      'ko_call',
      'winner_call',
    ]);
    if (showText && subtitleEvents.has(eventId)) {
      this.emitSubtitle(fighter.name, showText, eventId === 'super' ? 3200 : 2100);
    }

    if (entry.mode === 'audio' && entry.audioUrl) {
      this.playAudioUrl(entry.audioUrl);
      return;
    }
    if (entry.mode === 'both' && entry.audioUrl) {
      this.playAudioUrl(entry.audioUrl);
      if (showText) {
        setTimeout(() => {
          this.speakTelugu(showText, { rate: entry.voiceRate, pitch: entry.voicePitch });
        }, 250);
      }
      return;
    }
    if (showText && this.ttsEnabled) {
      this.speakTelugu(showText, { rate: entry.voiceRate, pitch: entry.voicePitch });
    }
  }

  startMusic() {
    if (!this.musicEnabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicPlaying = true;
    const bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const leadNotes = [440, 0, 523.25, 0, 587.33, 523.25, 440, 392];
    let step = 0;

    this.musicTimer = setInterval(() => {
      if (!this.musicPlaying || !this.musicEnabled) {
        this.stopMusic();
        return;
      }
      const b = bassNotes[step % bassNotes.length];
      const l = leadNotes[step % leadNotes.length];
      if (b) this.playTone(b, b * 0.96, 0.16, 'sawtooth', 0.022);
      if (step % 2 === 0) this.playTone(115, 42, 0.08, 'sine', 0.045); // kick pulse
      if (step % 2 === 1) this.playNoise(0.035, 0.022, 4200); // hi-hat
      if (l) this.playTone(l, l, 0.12, 'triangle', 0.014);
      step += 1;
    }, 185);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();

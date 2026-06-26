class AudioService {
  private ctx: AudioContext | null = null;
  private bgmNode: OscillatorNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmInterval: any = null;
  private isBgmPlaying: boolean = false;
  private isMuted: boolean = false;

  constructor() {
    // Initialized on first user interaction
  }

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  mute() {
    this.isMuted = true;
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
    }
  }

  unmute() {
    this.isMuted = false;
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(0.08, this.ctx?.currentTime || 0);
    }
  }

  toggleMute() {
    if (this.isMuted) {
      this.unmute();
      return false;
    } else {
      this.mute();
      return true;
    }
  }

  getIsMuted() {
    return this.isMuted;
  }

  getIsBgmPlaying() {
    return this.isBgmPlaying;
  }

  // Generic note helper
  private playTone(freq: number, type: OscillatorType, duration: number, volume: number, fadeOut = true) {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      if (fadeOut) {
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      } else {
        gain.gain.setValueAtTime(volume, this.ctx.currentTime + duration - 0.01);
        gain.gain.setValueAtTime(0, this.ctx.currentTime + duration);
      }

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio playTone error:', e);
    }
  }

  playHover() {
    this.playTone(440, 'sine', 0.08, 0.05);
  }

  playSelect() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    this.playTone(523.25, 'triangle', 0.1, 0.1); // C5
    setTimeout(() => {
      this.playTone(659.25, 'triangle', 0.15, 0.1); // E5
    }, 80);
  }

  playJump() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch (e) {
      // Ignore
    }
  }

  playCollect() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      // High pitch arpeggio (C6 then G6)
      this.playTone(1046.50, 'sine', 0.12, 0.08); // C6
      setTimeout(() => {
        this.playTone(1567.98, 'sine', 0.2, 0.08); // G6
      }, 60);
    } catch (e) {}
  }

  playHit() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      // Noise-like low frequency crash
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch (e) {}
  }

  playAttack() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch (e) {}
  }

  playDash() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) {}
  }

  playVictory() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major scale arpeggio
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.2, 0.08);
      }, index * 80);
    });
  }

  playDefeat() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const notes = [311.13, 293.66, 261.63, 196.00]; // Eb, D, C, G sad minor descending
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 'sawtooth', 0.35, 0.08);
      }, index * 180);
    });
  }

  // Synthesizes a traditional "Dan Sai / Phi Ta Khon" rhythmic folk drum pattern
  startBGM() {
    this.init();
    if (!this.ctx) return;
    if (this.isBgmPlaying) return;

    this.isBgmPlaying = true;
    let beatIndex = 0;

    // Rhythmic pattern: Dan Sai Isan Long-drum (Klong Yao / Bong Lang style beat)
    // 1 & 2 & 3 & 4 &
    // D - T - D D T -  (D = Deep drum, T = Treble rimshot/gong)
    const pattern = [
      { type: 'drum-deep', pitch: 65, duration: 0.15, vol: 0.4 },
      { type: 'rest' },
      { type: 'drum-high', pitch: 180, duration: 0.08, vol: 0.25 },
      { type: 'rest' },
      { type: 'drum-deep', pitch: 65, duration: 0.12, vol: 0.35 },
      { type: 'drum-deep', pitch: 62, duration: 0.12, vol: 0.3 },
      { type: 'drum-high', pitch: 180, duration: 0.08, vol: 0.25 },
      { type: 'rest' },
    ];

    const playBeat = () => {
      if (!this.isBgmPlaying || this.isMuted || !this.ctx) return;

      const currentBeat = pattern[beatIndex];
      if (currentBeat.type !== 'rest') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (currentBeat.type === 'drum-deep') {
          // Low tom-drum frequency sweep for native boom sound
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(currentBeat.pitch, this.ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + currentBeat.duration);
          
          gain.gain.setValueAtTime(currentBeat.vol * 0.15, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + currentBeat.duration);
        } else if (currentBeat.type === 'drum-high') {
          // High woodblock/bell sound representing native percussion (Phin/Gong/Ching)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(currentBeat.pitch, this.ctx.currentTime);
          osc.frequency.setValueAtTime(currentBeat.pitch * 2, this.ctx.currentTime);

          gain.gain.setValueAtTime(currentBeat.vol * 0.08, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + currentBeat.duration);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + currentBeat.duration);
      }

      // Add a subtle faint bass melody on beat 1 and 5 to represent a simplified Phin lute
      if (beatIndex === 0 || beatIndex === 4) {
        const phinPitches = [110, 130.81, 146.83, 164.81]; // A2, C3, D3, E3 Isan pentatonic scale
        const randPitch = phinPitches[Math.floor(Math.random() * phinPitches.length)];
        
        const phinOsc = this.ctx.createOscillator();
        const phinGain = this.ctx.createGain();
        phinOsc.type = 'sawtooth';
        phinOsc.frequency.setValueAtTime(randPitch, this.ctx.currentTime);
        
        phinGain.gain.setValueAtTime(0.015, this.ctx.currentTime);
        phinGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
        
        // Simple bandpass filter to sound more like a Phin string
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 500;
        filter.Q.value = 2;

        phinOsc.connect(filter);
        filter.connect(phinGain);
        phinGain.connect(this.ctx.destination);
        
        phinOsc.start();
        phinOsc.stop(this.ctx.currentTime + 0.4);
      }

      beatIndex = (beatIndex + 1) % pattern.length;
    };

    // Keep tempo at around 125 BPM (which is ~120ms per 16th note/step)
    this.bgmInterval = setInterval(playBeat, 135);
  }

  stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const audio = new AudioService();
export default audio;

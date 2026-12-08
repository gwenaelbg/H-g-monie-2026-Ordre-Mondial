import type { AudioChannelKey, AudioSettings } from './engineSettings';

export type SpatialSfxType =
  | 'click'
  | 'hover'
  | 'confirm'
  | 'tab'
  | 'alert'
  | 'war'
  | 'diplomacy'
  | 'trade'
  | 'research'
  | 'nuclear'
  | 'ideology_cue';

interface AmbientNodes {
  oscLow: OscillatorNode;
  oscHarm: OscillatorNode;
  oscSub: OscillatorNode;
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  bedGain: GainNode;
}

const CHANNEL_KEYS: readonly AudioChannelKey[] = [
  'master',
  'ambient',
  'ui',
  'alerts',
  'ideology',
];

/**
 * Moteur WebAudio 5 canaux avec spatialisation stéréo (-1..+1),
 * compresseur dynamique master et ambiance adaptative DEFCON.
 *
 * Graphe :
 * [Sources] -> Channel GainNode (ambient | ui | alerts | ideology)
 *           -> Optional StereoPannerNode
 *           -> Mix Bus -> (DynamicsCompressorNode | Bypass)
 *           -> Master GainNode -> AudioContext.destination
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mixBus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private channelGains: Partial<Record<Exclude<AudioChannelKey, 'master'>, GainNode>> = {};
  private ambientNodes: AmbientNodes | null = null;

  private settings: AudioSettings = {
    channels: {
      master: { volume: 85, muted: false },
      ambient: { volume: 55, muted: false },
      ui: { volume: 80, muted: false },
      alerts: { volume: 90, muted: false },
      ideology: { volume: 75, muted: false },
    },
    dynamicDefconAudio: true,
    spatialStereo: true,
    muteOnBlur: false,
    compressorEnabled: true,
  };

  private isWindowBlurred = false;
  private isDocumentHidden = false;
  private pauseWhenHidden = true;
  private compressorConnected = false;
  private defconLevel = 5;
  private inWar = false;
  private unlockBound = false;

  constructor() {
    this.bindAutoUnlock();
  }

  private bindAutoUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const handleGesture = () => {
      void this.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true, once: false });
    window.addEventListener('keydown', handleGesture, { passive: true, once: false });
  }

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    try {
      const ctx = new Ctor();
      this.ctx = ctx;

      const mixBus = ctx.createGain();
      mixBus.gain.value = 1;
      this.mixBus = mixBus;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;
      this.compressor = compressor;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      this.masterGain = masterGain;

      (['ambient', 'ui', 'alerts', 'ideology'] as const).forEach((ch) => {
        const g = ctx.createGain();
        g.gain.value = this.computeChannelGain(ch);
        g.connect(mixBus);
        this.channelGains[ch] = g;
      });

      this.rewireCompressor(this.settings.compressorEnabled);
      masterGain.connect(ctx.destination);
      this.applyAllGains(true);
      return ctx;
    } catch {
      return null;
    }
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.applyAllGains(false);
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  public getChannelBus(channel: Exclude<AudioChannelKey, 'master'>): GainNode | null {
    this.ensureContext();
    return this.channelGains[channel] || null;
  }

  public getContext(): AudioContext | null {
    return this.ensureContext();
  }

  private rewireCompressor(enabled: boolean): void {
    if (!this.mixBus || !this.compressor || !this.masterGain) return;
    if (this.compressorConnected === enabled && this.mixBus.numberOfOutputs > 0) {
      try {
        this.mixBus.disconnect();
        this.compressor.disconnect();
      } catch {
        // Ignore initial disconnect
      }
    } else {
      try {
        this.mixBus.disconnect();
        this.compressor.disconnect();
      } catch {
        // Ignore
      }
    }

    if (enabled) {
      this.mixBus.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.compressorConnected = true;
    } else {
      this.mixBus.connect(this.masterGain);
      this.compressorConnected = false;
    }
  }

  private computeMasterGain(): number {
    const master = this.settings.channels.master;
    if (master.muted || master.volume <= 0) return 0;
    if (this.settings.muteOnBlur && this.isWindowBlurred) return 0;
    if (this.pauseWhenHidden && this.isDocumentHidden) return 0;
    return Math.pow(master.volume / 100, 1.35);
  }

  private computeChannelGain(channel: Exclude<AudioChannelKey, 'master'>): number {
    const cfg = this.settings.channels[channel];
    if (!cfg || cfg.muted || cfg.volume <= 0) return 0;
    return Math.pow(cfg.volume / 100, 1.35);
  }

  private applyAllGains(immediate = false): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const tc = immediate ? 0.005 : 0.035;

    const targetMaster = this.computeMasterGain();
    this.masterGain.gain.setTargetAtTime(targetMaster, now, tc);

    (['ambient', 'ui', 'alerts', 'ideology'] as const).forEach((ch) => {
      const node = this.channelGains[ch];
      if (node) {
        node.gain.setTargetAtTime(this.computeChannelGain(ch), now, tc);
      }
    });
  }

  public applySettings(next: AudioSettings, pauseWhenHidden?: boolean): void {
    const prevComp = this.settings.compressorEnabled;
    this.settings = {
      ...next,
      channels: CHANNEL_KEYS.reduce(
        (acc, key) => {
          acc[key] = { ...next.channels[key] };
          return acc;
        },
        {} as AudioSettings['channels']
      ),
    };
    if (typeof pauseWhenHidden === 'boolean') {
      this.pauseWhenHidden = pauseWhenHidden;
    }

    if (this.ctx) {
      if (prevComp !== this.settings.compressorEnabled) {
        this.rewireCompressor(this.settings.compressorEnabled);
      }
      this.applyAllGains(false);
      this.syncAmbientBed();
    }
  }

  public setWindowBlurred(blurred: boolean): void {
    if (this.isWindowBlurred === blurred) return;
    this.isWindowBlurred = blurred;
    this.applyAllGains(false);
  }

  public setDocumentHidden(hidden: boolean): void {
    if (this.isDocumentHidden === hidden) return;
    this.isDocumentHidden = hidden;
    this.applyAllGains(false);
  }

  private ensureAmbientBed(): AmbientNodes | null {
    const ctx = this.ensureContext();
    const ambientBus = this.channelGains.ambient;
    if (!ctx || !ambientBus) return null;
    if (this.ambientNodes) return this.ambientNodes;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 1.4;

    const oscLow = ctx.createOscillator();
    oscLow.type = 'sine';
    oscLow.frequency.value = 55;

    const oscHarm = ctx.createOscillator();
    oscHarm.type = 'triangle';
    oscHarm.frequency.value = 110;

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sawtooth';
    oscSub.frequency.value = 82.4;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.14;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 38;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscLow.connect(filter);
    oscHarm.connect(filter);
    oscSub.connect(subGain);
    subGain.connect(filter);

    filter.connect(bedGain);
    bedGain.connect(ambientBus);

    const now = ctx.currentTime;
    oscLow.start(now);
    oscHarm.start(now);
    oscSub.start(now);
    lfo.start(now);

    this.ambientNodes = { oscLow, oscHarm, oscSub, filter, lfo, lfoGain, bedGain };
    return this.ambientNodes;
  }

  private syncAmbientBed(): void {
    if (!this.ambientNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const { oscLow, oscHarm, oscSub, filter, lfo, bedGain } = this.ambientNodes;

    const dynamic = this.settings.dynamicDefconAudio;
    const clampedDefcon = Math.max(1, Math.min(5, Math.round(this.defconLevel)));
    const tension = dynamic ? (5 - clampedDefcon) / 4 : 0;
    const warBoost = dynamic && this.inWar ? 0.25 : 0;
    const intensity = Math.min(1, tension + warBoost);

    const targetGain =
      this.settings.channels.ambient.muted || this.settings.channels.ambient.volume <= 0
        ? 0.0001
        : 0.045 + intensity * 0.035;

    bedGain.gain.setTargetAtTime(targetGain, now, 0.35);
    filter.frequency.setTargetAtTime(220 + intensity * 460, now, 0.4);
    oscLow.frequency.setTargetAtTime(clampedDefcon <= 2 ? 49 : 55, now, 0.45);
    oscHarm.frequency.setTargetAtTime(clampedDefcon <= 2 ? 98.5 : 110, now, 0.45);
    oscSub.frequency.setTargetAtTime(clampedDefcon === 1 ? 73.4 : 82.4, now, 0.45);
    lfo.frequency.setTargetAtTime(0.12 + intensity * 0.65, now, 0.35);
  }

  /**
   * Ajuste dynamiquement la nappe sonore d'ambiance selon DEFCON (5 -> 1) et l'état de guerre.
   */
  public updateDefconMood(defcon: number, inWar: boolean): void {
    this.defconLevel = Math.max(1, Math.min(5, Math.round(defcon) || 5));
    this.inWar = Boolean(inWar);
    if (this.ctx && this.ctx.state === 'running' && this.ambientNodes) {
      this.syncAmbientBed();
    }
  }

  public startAmbientBed(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    void this.unlock().then((running) => {
      if (!running) return;
      this.ensureAmbientBed();
      this.syncAmbientBed();
    });
  }

  private createPannedOutput(
    ctx: AudioContext,
    channel: Exclude<AudioChannelKey, 'master'>,
    normalizedScreenX: number
  ): AudioNode | null {
    const bus = this.channelGains[channel];
    if (!bus) return null;

    if (this.settings.spatialStereo && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const clampedX = Math.max(-1, Math.min(1, Number.isFinite(normalizedScreenX) ? normalizedScreenX : 0));
      panner.pan.setValueAtTime(clampedX * 0.85, ctx.currentTime);
      panner.connect(bus);
      return panner;
    }
    return bus;
  }

  /**
   * Joue un effet sonore synthétique spatialisé sur la position horizontale de la carte (-1 gauche .. +1 droite).
   */
  public playSpatialSfx(type: SpatialSfxType, normalizedScreenX = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.computeMasterGain() <= 0) return;

    const channel: Exclude<AudioChannelKey, 'master'> =
      type === 'alert' || type === 'war' || type === 'nuclear'
        ? 'alerts'
        : type === 'ideology_cue'
          ? 'ideology'
          : 'ui';

    if (this.computeChannelGain(channel) <= 0) return;

    const out = this.createPannedOutput(ctx, channel, normalizedScreenX);
    if (!out) return;

    const now = ctx.currentTime;

    const playTone = (
      freqStart: number,
      freqEnd: number,
      duration: number,
      wave: OscillatorType,
      peakGain: number,
      delay = 0
    ) => {
      const t0 = now + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + duration);
      }
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(env);
      env.connect(out);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    };

    switch (type) {
      case 'hover':
        playTone(620, 680, 0.045, 'sine', 0.06);
        break;
      case 'click':
        playTone(540, 390, 0.065, 'triangle', 0.14);
        break;
      case 'tab':
        playTone(460, 640, 0.075, 'sine', 0.12);
        break;
      case 'confirm':
        playTone(523.25, 523.25, 0.11, 'triangle', 0.14, 0);
        playTone(659.25, 659.25, 0.15, 'triangle', 0.15, 0.07);
        break;
      case 'trade':
        playTone(660, 740, 0.09, 'sine', 0.12, 0);
        playTone(880, 920, 0.13, 'triangle', 0.13, 0.06);
        break;
      case 'diplomacy':
        playTone(392, 392, 0.14, 'triangle', 0.14, 0);
        playTone(493.88, 587.33, 0.22, 'sine', 0.15, 0.08);
        break;
      case 'research':
        playTone(523.25, 587.33, 0.1, 'sine', 0.12, 0);
        playTone(659.25, 783.99, 0.14, 'sine', 0.13, 0.08);
        playTone(1046.5, 1046.5, 0.22, 'triangle', 0.14, 0.16);
        break;
      case 'alert':
        playTone(740, 620, 0.16, 'sawtooth', 0.14, 0);
        playTone(740, 580, 0.2, 'sawtooth', 0.16, 0.19);
        break;
      case 'war':
        playTone(196, 146.83, 0.24, 'sawtooth', 0.18, 0);
        playTone(146.83, 110, 0.34, 'triangle', 0.2, 0.14);
        break;
      case 'nuclear':
        playTone(880, 440, 0.38, 'sawtooth', 0.18, 0);
        playTone(440, 220, 0.45, 'sawtooth', 0.2, 0.24);
        playTone(65, 42, 0.65, 'sine', 0.24, 0.12);
        break;
      case 'ideology_cue':
        playTone(261.63, 261.63, 0.18, 'triangle', 0.14, 0);
        playTone(329.63, 329.63, 0.18, 'triangle', 0.14, 0.12);
        playTone(392.0, 523.25, 0.32, 'sine', 0.16, 0.24);
        break;
    }
  }

  /**
   * Joue un aperçu sonore dédié à un canal dans le menu Paramètres.
   */
  public testChannel(channel: AudioChannelKey): void {
    void this.unlock().then(() => {
      if (channel === 'ui') {
        this.playSpatialSfx('confirm', 0);
      } else if (channel === 'alerts') {
        this.playSpatialSfx('alert', this.settings.spatialStereo ? 0.35 : 0);
      } else if (channel === 'ideology') {
        this.playSpatialSfx('ideology_cue', 0);
      } else if (channel === 'ambient') {
        this.ensureAmbientBed();
        this.syncAmbientBed();
        const ctx = this.ctx;
        const bus = this.channelGains.ambient;
        if (!ctx || !bus) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(164.8, now + 0.55);
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.18, now + 0.12);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        osc.connect(filter);
        filter.connect(env);
        env.connect(bus);
        osc.start(now);
        osc.stop(now + 0.68);
      } else {
        this.playSpatialSfx('research', 0);
      }
    });
  }

  public getEffectiveRuntimeMultipliers(): {
    master: number;
    sfx: number;
    ambient: number;
    alerts: number;
    ideology: number;
    muted: boolean;
  } {
    const masterGain = this.computeMasterGain();
    return {
      master: masterGain,
      sfx: masterGain * this.computeChannelGain('ui'),
      ambient: masterGain * this.computeChannelGain('ambient'),
      alerts: masterGain * this.computeChannelGain('alerts'),
      ideology: masterGain * this.computeChannelGain('ideology'),
      muted: masterGain <= 0.0001,
    };
  }

  public dispose(): void {
    if (this.ambientNodes) {
      try {
        this.ambientNodes.oscLow.stop();
        this.ambientNodes.oscHarm.stop();
        this.ambientNodes.oscSub.stop();
        this.ambientNodes.lfo.stop();
      } catch {
        // Ignore already stopped
      }
      this.ambientNodes = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

export const audioEngine = new AudioEngine();

declare global {
  interface Window {
    __HEGEMONIE_AUDIO_ENGINE__?: AudioEngine;
  }
}

if (typeof window !== 'undefined') {
  window.__HEGEMONIE_AUDIO_ENGINE__ = audioEngine;
}

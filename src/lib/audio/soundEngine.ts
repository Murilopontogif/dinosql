"use client";

import { DinoCode } from "@/types/dino.types";

class DinoSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startValeMusic(): (() => void) | undefined {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const mix = ctx.createGain();
    mix.gain.value = 0.14;
    mix.connect(ctx.destination);

    // Quatro compassos em 6/8, com baixo suave e melodia dedilhada.
    const bass = [48, 45, 53, 55];
    const melody = [
      [64, 67, 72, 71, 67, 64],
      [64, 69, 72, 0, 69, 67],
      [65, 69, 72, 74, 72, 69],
      [67, 71, 74, 0, 71, 67],
    ];
    const playNote = (pitch: number, at: number, length: number, tone: OscillatorType) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone;
      osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.34, at + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain);
      gain.connect(mix);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(at);
      osc.stop(at + length);
    };
    let bar = 0;
    let nextBar = ctx.currentTime + 0.03;
    const step = 0.23;
    const schedule = () => {
      if (ctx.currentTime + 0.15 < nextBar) return;
      const at = Math.max(nextBar, ctx.currentTime);
      if (!this.muted) {
        playNote(bass[bar], at, step * 5, "sine");
        melody[bar].forEach((pitch, i) => {
          if (pitch) playNote(pitch, at + i * step, step * 1.4, "triangle");
        });
      }
      nextBar = at + 6 * step;
      bar = (bar + 1) % melody.length;
    };
    schedule();
    const timer = window.setInterval(schedule, 100);
    return () => {
      window.clearInterval(timer);
      mix.gain.setTargetAtTime(0, ctx.currentTime, 0.018);
      window.setTimeout(() => mix.disconnect(), 120);
    };
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  /** Som tátil de madeira/pedra ao clicar em botões */
  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Som magnético de encaixe de blocos Scratch */
  public playSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [420, 630].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.2, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.1);
    });
  }

  /** Som futurista de scanner NFC quando um fóssil é desbloqueado */
  public playScanLaser(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.34);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** Aviso amigável quando faltam peças no JOIN */
  public playGentleHint(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 262].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.18, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.2);
    });
  }

  /** Fanfarra mágica estilo Vale Encantado ao despertar um dinossauro */
  public playVictoryFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const start = now + i * 0.11;
      const duration = i === notes.length - 1 ? 0.55 : 0.16;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  }

  /** Acorde cristalino de descoberta quando uma peça 3D aparece na tela */
  public playFossilDiscovery(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const start = now + i * 0.085;
      const duration = i === notes.length - 1 ? 0.6 : 0.22;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  }

  /** Som de guardar item voando para dentro da Mochila */
  public playBackpackStore(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Rugido vocal sintetizado exclusivo para cada espécie */
  public playDinoRoar(dino: DinoCode): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Ruído filtrado + oscilador grave/agudo personalizado por espécie
    const bufferSize = ctx.sampleRate * 0.9;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const noiseGain = ctx.createGain();

    if (dino === "PTER") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.55);
      filter.frequency.setValueAtTime(1400, now);
    } else if (dino === "MOSA") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(240, now + 0.3);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.85);
      filter.frequency.setValueAtTime(340, now);
    } else if (dino === "BRON") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(195, now + 0.4);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.85);
      filter.frequency.setValueAtTime(300, now);
    } else if (dino === "SPIN") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.8);
      filter.frequency.setValueAtTime(520, now);
    } else {
      // TRIC
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.linearRampToValueAtTime(165, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.75);
      filter.frequency.setValueAtTime(420, now);
    }

    oscGain.gain.setValueAtTime(0.24, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    osc.start(now);
    whiteNoise.start(now);
    osc.stop(now + 0.88);
    whiteNoise.stop(now + 0.85);
  }
}

export const soundEngine = new DinoSoundEngine();

// Sound, kept as soft as the picture: a low hum that starts only when
// the player first touches the game (browsers ask for a gesture), and
// quiets as the night dims. Every tone is made here with WebAudio — no
// sound file is loaded, so the app stays offline and self-contained.
import { QUIET_DEPTH } from './config.js';

export function createAudio() {
  const audio = {
    ctx: null,
    humGain: null,
    started: false,
  };

  audio.ensure = () => {
    if (audio.ctx) return true;
    try {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctx) return false;
      audio.ctx = new Ctx();
      // Two low sines, slightly apart, through a soft low-pass: a hum,
      // not a note — nothing here should demand attention.
      const gain = audio.ctx.createGain();
      gain.gain.value = 0;
      const filter = audio.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.connect(filter);
      filter.connect(audio.ctx.destination);
      for (const freq of [110, 164.8]) {
        const osc = audio.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        osc.start();
      }
      audio.humGain = gain;
      return true;
    } catch {
      return false;
    }
  };

  audio.startHum = () => {
    if (!audio.ensure() || audio.started) return;
    audio.started = true;
    audio.ctx.resume?.();
    audio.humGain.gain.setTargetAtTime(0.05, audio.ctx.currentTime, 1.5);
  };

  // Follow the dimming: quieter as the night deepens. Called every frame;
  // setTargetAtTime keeps the change smooth, never a step.
  audio.setDim = (dim) => {
    if (!audio.ctx || !audio.humGain || !audio.started) return;
    const volume = 0.05 * (1 - dim * QUIET_DEPTH);
    audio.humGain.gain.setTargetAtTime(Math.max(0, volume), audio.ctx.currentTime, 0.4);
  };

  // One soft chime when a ring settles: a high sine that fades away.
  audio.chime = () => {
    if (!audio.ensure()) return;
    audio.ctx.resume?.();
    const now = audio.ctx.currentTime;
    for (const [freq, delay] of [[659.3, 0], [987.8, 0.35]]) {
      const osc = audio.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = audio.ctx.createGain();
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.2);
      osc.connect(gain);
      gain.connect(audio.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 2.4);
    }
  };

  return audio;
}

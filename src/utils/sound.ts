// Web Audio API Synth for Cartoon Sound Effects and Bouncy Jungle Bgm
let audioCtx: AudioContext | null = null;
let bgmInterval: any = null;
let bgmNodes: AudioNode[] = [];
let currentBgmGenre: string | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playSfx(type: string) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    switch (type) {
      case 'chirp': {
        // Birds chirping
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1500, now);
        osc.frequency.exponentialRampToValueAtTime(2800, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);

        // Second chirp
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1600, now + 0.1);
        osc2.frequency.exponentialRampToValueAtTime(3000, now + 0.2);
        gain2.gain.setValueAtTime(0.08, now + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.3);
        break;
      }
      case 'squeak': {
        // Squeeze / Squeak door
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.linearRampToValueAtTime(1500, now + 0.15);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.3);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
      case 'sneeze': {
        // Sneeze: deep breath in, then white-noise sneeze
        const bufferSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.01, now); // Inhale
        gain.gain.exponentialRampToValueAtTime(0.2, now + 0.1); // Achoo!
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.4);

        // Vocal "achoo" pitch
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.25);
        oscGain.gain.setValueAtTime(0.12, now + 0.08);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now + 0.08);
        osc.stop(now + 0.4);
        break;
      }
      case 'splash': {
        // Water Splash: noise burst + rising bubbles
        const bufferSize = ctx.sampleRate * 0.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, now);
        filter.frequency.exponentialRampToValueAtTime(400, now + 0.4);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.5);

        // 3 mini bubble squeaks
        for (let i = 0; i < 3; i++) {
          const bTime = now + 0.05 + i * 0.1;
          const bOsc = ctx.createOscillator();
          const bGain = ctx.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(200 + Math.random() * 300, bTime);
          bOsc.frequency.exponentialRampToValueAtTime(1500, bTime + 0.08);
          bGain.gain.setValueAtTime(0.08, bTime);
          bGain.gain.exponentialRampToValueAtTime(0.001, bTime + 0.09);
          bOsc.connect(bGain);
          bGain.connect(ctx.destination);
          bOsc.start(bTime);
          bOsc.stop(bTime + 0.1);
        }
        break;
      }
      case 'crunch': {
        // Chalk Eating: series of brief crunches
        for (let i = 0; i < 4; i++) {
          const cTime = now + i * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(120 + Math.random() * 80, cTime);
          osc.frequency.exponentialRampToValueAtTime(30, cTime + 0.08);

          // Add some crackle noise
          const noiseOsc = ctx.createOscillator();
          noiseOsc.type = 'sawtooth';
          noiseOsc.frequency.setValueAtTime(2000 + Math.random() * 1000, cTime);

          gain.gain.setValueAtTime(0.12, cTime);
          gain.gain.exponentialRampToValueAtTime(0.001, cTime + 0.08);

          osc.connect(gain);
          noiseOsc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(cTime);
          osc.stop(cTime + 0.09);
          noiseOsc.start(cTime);
          noiseOsc.stop(cTime + 0.09);
        }
        break;
      }
      case 'draw': {
        // Squeaky chalk drawing
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1800, now);
        osc.frequency.linearRampToValueAtTime(2200, now + 0.08);
        osc.frequency.linearRampToValueAtTime(1400, now + 0.16);
        osc.frequency.linearRampToValueAtTime(2000, now + 0.24);

        gain.gain.setValueAtTime(0.04, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case 'laugh': {
        // Cartoon bounce laughter (wah-wah effect)
        for (let i = 0; i < 5; i++) {
          const lTime = now + i * 0.15;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(350, lTime);
          osc.frequency.exponentialRampToValueAtTime(550, lTime + 0.06);
          osc.frequency.linearRampToValueAtTime(400, lTime + 0.12);

          gain.gain.setValueAtTime(0.08, lTime);
          gain.gain.exponentialRampToValueAtTime(0.001, lTime + 0.13);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(lTime);
          osc.stop(lTime + 0.15);
        }
        break;
      }
      case 'win': {
        // Kindness medal sparkling gold fan-fare arpeggio
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major scale Sparkle
        notes.forEach((freq, idx) => {
          const noteTime = now + idx * 0.08;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, noteTime);

          // Add Vibrato
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.value = 15; // 15 Hz
          lfoGain.gain.value = 10; // Vibrato depth
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);

          gain.gain.setValueAtTime(0.07, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.25);

          osc.connect(gain);
          gain.connect(ctx.destination);

          lfo.start(noteTime);
          lfo.stop(noteTime + 0.26);
          osc.start(noteTime);
          osc.stop(noteTime + 0.26);
        });
        break;
      }
      case 'hug': {
        // Warm group hug soft sweet bells
        const notes = [349.23, 440.00, 523.25, 587.33, 698.46]; // F Major sweet chord
        notes.forEach((freq, idx) => {
          const noteTime = now + idx * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, noteTime);

          gain.gain.setValueAtTime(0.06, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.8);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(noteTime);
          osc.stop(noteTime + 0.9);
        });
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("Audio error: ", err);
  }
}

// Bouncy Generative Background Music Sequencer
export function startBgm(genre: 'bouncy' | 'orchestral' | 'lofi' | 'cartoon') {
  try {
    const ctx = getAudioContext();
    if (bgmInterval) {
      if (currentBgmGenre === genre) return;
      stopBgm();
    }

    currentBgmGenre = genre;
    let step = 0;

    // Define scales for genres
    // C Major Pentatonic for bouncy/cartoon
    // C Lydian for Orchestral
    // C Minor 7 for Lofi
    const scales: Record<string, number[]> = {
      bouncy: [130.81, 164.81, 196.00, 261.63, 329.63, 392.00, 523.25], // C Major
      cartoon: [146.83, 185.00, 220.00, 293.66, 369.99, 440.00, 587.33], // D Major funny jump
      orchestral: [130.81, 164.81, 196.00, 246.94, 293.66, 329.63, 392.00], // C Lydian majestic
      lofi: [116.54, 138.59, 174.61, 233.08, 277.18, 349.23, 466.16], // A# Minor chill
    };

    const scale = scales[genre] || scales.bouncy;
    const tempo = genre === 'lofi' ? 450 : genre === 'orchestral' ? 400 : 250; // ms per beat

    bgmInterval = setInterval(() => {
      const now = ctx.currentTime;

      // Bass line on beat 1 and 3
      if (step % 4 === 0 || step % 4 === 2) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const bassFreq = scale[0] / 2; // Octave below
        osc.frequency.setValueAtTime(bassFreq, now);
        gain.gain.setValueAtTime(genre === 'lofi' ? 0.08 : 0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (tempo / 1000) * 0.95);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + tempo / 1000);
      }

      // Melody arpeggio
      if (step % 2 === 0 || Math.random() > 0.4) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = genre === 'lofi' ? 'sine' : 'sine';
        
        // Pick melody note
        let noteIdx = 2 + (step % 4);
        if (Math.random() > 0.6) noteIdx = Math.floor(Math.random() * scale.length);
        const freq = scale[noteIdx];

        osc.frequency.setValueAtTime(freq, now);

        // Add interesting slide for cartoon genre
        if (genre === 'cartoon' && Math.random() > 0.6) {
          osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.12);
        }

        gain.gain.setValueAtTime(genre === 'lofi' ? 0.03 : 0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (tempo / 1000) * 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + tempo / 1000);
      }

      // Mini high-hat click on offbeats
      if (step % 2 === 1 && genre !== 'orchestral') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(10000, now);
        gain.gain.setValueAtTime(0.005, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      }

      step = (step + 1) % 16;
    }, tempo);
  } catch (err) {
    console.error("BGM Error: ", err);
  }
}

export function stopBgm() {
  if (bgmInterval) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
  currentBgmGenre = null;
}

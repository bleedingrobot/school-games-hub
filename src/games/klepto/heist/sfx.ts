/**
 * KleptoKitty's sound effects: the original's ZzFX recipes (src/data.js in github.com/eoinmcg/kleptokitty), made by the
 * ZzFX sample maker as LittleJS has it (ZzFX by Frank Force, MIT; LittleJS by Frank Force, MIT), played on the hub's one
 * shared sound player (src/lib/audio.ts), so iPads wake it on the first tap.
 */
/* eslint-disable */
// @ts-nocheck: copied as written (MIT), kept as close to the original as possible.
import { sharedAudio } from '../../../lib/audio';

const RATE = 44100;

/** The original's sounds (D.sfx). */
const RECIPES: Record<string, (number | undefined)[]> = {
  click: [1, 0.5],
  siren: [, 0, 960, , 1, 0.01, , 0.8, -0.01, , -190, 0.5, , 0.05, , , 1],
  pickup: [, , 491, 0.01, 0.06, 0.07, 1, 2.7, , , 419, 0.09, , , , , , 0.65, 0.02, , 257],
  hit: [2.4, , 51, 0.02, 0.1, 0.12, 2, 1.6, , , , , 0.01, 2, , 0.2, 0.11, 0.74, 0.08, 0.28],
  key: [0.8, , 444, 0.09, 0.24, 0.35, , 3.7, , , 81, 0.09, 0.03, , , , , 0.54, 0.23, 0.29, 211],
  open: [1.1, , 250, 0.07, 0.24, 0.26, , 2, , 164, 211, 0.07, 0.08, , , 0.1, , 0.75, 0.12, 0.09, 115],
  spotted: [, 0.1, 75, 0.03, 0.08, 0.17, 1, 1.88, 7.83, , , , , 0.4],
  ui: [1, 0],
};
RECIPES.step = RECIPES.click;

/** LittleJS's default sound volume. */
const VOLUME = 0.3;
const made = new Map<string, AudioBuffer>();

export function playSound(name: string): void {
  const ctx = sharedAudio();
  const recipe = RECIPES[name];
  if (!ctx || !recipe) return;
  let buffer = made.get(name);
  if (!buffer) {
    const samples = zzfxG(...recipe);
    buffer = ctx.createBuffer(1, Math.max(1, samples.length), RATE);
    buffer.getChannelData(0).set(samples);
    made.set(name, buffer);
  }
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = VOLUME * (name === 'step' ? 0.35 : 1);
  src.buffer = buffer;
  src.connect(gain).connect(ctx.destination);
  src.start();
}

function zzfxG(

    volume = 1,
    randomness = .05,
    frequency = 220,
    attack = 0,
    sustain = 0,
    release = .1,
    shape = 0,
    shapeCurve = 1,
    slide = 0, 
    deltaSlide = 0, 
    pitchJump = 0, 
    pitchJumpTime = 0, 
    repeatTime = 0, 
    noise = 0,
    modulation = 0,
    bitCrush = 0,
    delay = 0,
    sustainVolume = 1,
    decay = 0,
    tremolo = 0,
    filter = 0
)
{
    // init parameters
    let sampleRate = RATE,
        PI2 = Math.PI * 2, 
        startSlide = slide *= 500 * PI2 / sampleRate / sampleRate,
        startFrequency = frequency *= 
            (1 + (Math.random() * 2 - 1) * randomness) * PI2 / sampleRate,
        modOffset = 0, // modulation offset  
        repeat = 0,    // repeat offset
        crush = 0,     // bit crush offset
        jump = 1,      // pitch jump timer
        length,        // sample length
        b = [],        // sample buffer
        t = 0,         // sample time
        i = 0,         // sample index 
        s = 0,         // sample value
        f,             // wave frequency

        // biquad LP/HP filter
        quality = 2, w = PI2 * Math.abs(filter) * 2 / sampleRate,
        cos = Math.cos(w), alpha = Math.sin(w) / 2 / quality,
        a0 = 1 + alpha, a1 = -2*cos / a0, a2 = (1 - alpha) / a0,
        b0 = (1 + Math.sign(filter) * cos) / 2 / a0, 
        b1 = -(Math.sign(filter) + cos) / a0, b2 = b0,
        x2 = 0, x1 = 0, y2 = 0, y1 = 0;

        // scale by sample rate
        const minAttack = 9; // prevent pop if attack is 0
        attack = attack * sampleRate || minAttack;
        decay *= sampleRate;
        sustain *= sampleRate;
        release *= sampleRate;
        delay *= sampleRate;
        deltaSlide *= 500 * PI2 / sampleRate**3;
        modulation *= PI2 / sampleRate;
        pitchJump *= PI2 / sampleRate;
        pitchJumpTime *= sampleRate;
        repeatTime = repeatTime * sampleRate | 0;

    // generate waveform
    for(length = attack + decay + sustain + release + delay | 0;
        i < length; b[i++] = s * volume)                   // sample
    {
        if (!(++crush%(bitCrush*100|0)))                   // bit crush
        {
            s = shape? shape>1? shape>2? shape>3? shape>4? // wave shape
                (t/PI2%1 < shapeCurve/2? 1 : -1) :         // 5 square duty
                Math.sin(t**3) :                           // 4 noise
                Math.max(Math.min(Math.tan(t),1),-1):      // 3 tan
                1-(2*t/PI2%2+2)%2:                         // 2 saw
                1-4*Math.abs(Math.round(t/PI2)-t/PI2):          // 1 triangle
                Math.sin(t);                               // 0 sin

            s = (repeatTime ?
                    1 - tremolo + tremolo*Math.sin(PI2*i/repeatTime) // tremolo
                    : 1) *
                (shape>4?s:Math.sign(s)*Math.abs(s)**shapeCurve) * // shape curve
                (i < attack ? i/attack :                 // attack
                i < attack + decay ?                     // decay
                1-((i-attack)/decay)*(1-sustainVolume) : // decay falloff
                i < attack  + decay + sustain ?          // sustain
                sustainVolume :                          // sustain volume
                i < length - delay ?                     // release
                (length - i - delay)/release *           // release falloff
                sustainVolume :                          // release volume
                0);                                      // post release

            s = delay ? s/2 + (delay > i ? 0 :           // delay
                (i<length-delay? 1 : (length-i)/delay) * // release delay 
                b[i-delay|0]/2/volume) : s;              // sample delay

            if (filter)                                  // apply filter
                s = y1 = b2*x2 + b1*(x2=x1) + b0*(x1=s) - a2*y2 - a1*(y2=y1);
        }

        f = (frequency += slide += deltaSlide) *// frequency
            Math.cos(modulation*modOffset++);   // modulation
        t += f + f*noise*Math.sin(i**5);        // noise

        if (jump && ++jump > pitchJumpTime)     // pitch jump
        { 
            frequency += pitchJump;             // apply pitch jump
            startFrequency += pitchJump;        // also apply to start
            jump = 0;                           // stop pitch jump time
        } 

        if (repeatTime && !(++repeat % repeatTime)) // repeat
        { 
            frequency = startFrequency;   // reset frequency
            slide = startSlide;           // reset slide
            jump ||= 1;                   // reset pitch jump time
        }
    }

    return b; // return sample buffer
}

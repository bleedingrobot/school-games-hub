"""Makes Reel Bay's nature sounds (src/games/reel/sounds/, credits in CREDITS.md there).

    git clone --depth 1 https://github.com/dgreenheck/tidewater /tmp/tidewater
    pip install numpy scipy; python3 scripts/reel-sounds.py /tmp/tidewater/public/audio

Loops: LOOP seconds of a CC0 recording (or of made-in-code rain), joined end to start with an equal-power cross-fade, with
PAD seconds of the loop repeated at each end, so the game can loop from PAD to PAD + LOOP whatever silence an mp3 decoder
adds (ambience.ts). Calls: the recordings' own takes as they are, or made here from sine waves (bell, owl, chimes...).
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / 'src/games/reel/sounds'
SR, LOOP, PAD, FADE = 32000, 24, 0.25, 2.0
rng = np.random.default_rng(7)


def read(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC / f'{name}.ogg'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def write(name, x, kbps=56):
    pcm = np.clip(x, -0.98, 0.98).astype(np.float32).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', f'{kbps}k', str(OUT / f'{name}.mp3')], input=pcm, check=True)


def filt(x, kind, hz):
    return sosfilt(butter(2, hz, kind, fs=SR, output='sos'), x)


def loop(name, x, start=2.0, soft=None):
    """soft: a low-pass in Hz that takes the hiss off. Every loop ends up equally loud (RMS), so the game's levels compare."""
    if soft:
        x = filt(x, 'lowpass', soft)
    n, f, s = int(LOOP * SR), int(FADE * SR), int(start * SR)
    y = x[s:s + n].copy()
    k = np.linspace(0, np.pi / 2, f)
    y[:f] = y[:f] * np.sin(k) + x[s + n:s + n + f] * np.cos(k)
    y *= 0.07 / np.sqrt(np.mean(y ** 2))
    peak = np.abs(y).max()
    if peak > 0.9:
        y = np.tanh(y / 0.7) * 0.7
    p = int(PAD * SR)
    write(name, np.concatenate([y[-p:], y, y[:p]]))


def tone(hz, secs, decay, partials=((1, 1.0),), attack=0.006):
    t = np.arange(int(secs * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * hz * m * t) * np.exp(-t * decay * (0.6 + 0.4 * m)) for m, a in partials)
    return y * np.minimum(1, t / attack) * np.minimum(1, (secs - t) / 0.08)


def lay(secs, notes):
    y = np.zeros(int(secs * SR))
    for at, x in notes:
        i = int(at * SR)
        y[i:i + len(x)] += x[:len(y) - i]
    return y


def room(y, mix=0.3):
    """A soft echo tail."""
    out = y.copy()
    for d, g in ((0.11, .5), (0.19, .4), (0.31, .3), (0.47, .2), (0.67, .12)):
        i = int(d * SR)
        out[i:] += filt(y, 'lowpass', 2500)[:-i] * g * mix
    return out


def calls(name, takes, peak=0.6):
    """Joins takes with a little silence round each and prints their [start, length] for SLICES."""
    parts, slices, at = [np.zeros(int(0.08 * SR))], [], 0.08
    for t in takes:
        t = t * peak / np.abs(t).max()
        slices.append([round(at, 3), round(len(t) / SR, 3)])
        parts += [t, np.zeros(int(0.08 * SR))]
        at += len(t) / SR + 0.08
    write(name, np.concatenate(parts), 64)
    print(f"  '{name}': {slices},")


def cut(name, slices, soft=None):
    x = read(name)
    if soft:
        x = filt(x, 'lowpass', soft)
    return [x[int(s * SR):int((s + n) * SR)] for s, n in slices]


# ---- loops from recordings
loop('surf-far', read('surf_far'), soft=3500)
loop('boat-lap', read('boat_lap'), soft=5000)
loop('stream', read('boat_rush'), soft=5500)
loop('reef', read('under_reef'), soft=4000)
loop('whale-song', read('whale_song'))
loop('breeze', read('wind'), soft=2200)
loop('palms', read('palms'), soft=6000)
loop('crickets', read('crickets'), soft=7000)
loop('dawn-birds', read('birds_dawn'), soft=8000)

# ---- soft rain, made here: gentle noise plus lots of little drops
n = int((LOOP + FADE + 3) * SR)
rain = filt(filt(rng.standard_normal(n), 'lowpass', 5000), 'highpass', 500) * 0.10
for _ in range(1500):
    i = rng.integers(0, n - 2000)
    d = np.arange(1600) / SR
    rain[i:i + 1600] += np.sin(2 * np.pi * rng.uniform(900, 2600) * d) * np.exp(-d * rng.uniform(120, 300)) * rng.uniform(0.02, 0.14)
loop('rain', rain, start=0.5)

# ---- calls from recordings
waves = [np.concatenate([a, b]) for a, b in zip(cut('surf_wash', [[0.08, 1.404], [1.564, 2.054], [5.282, 1.354], [6.716, 1.904]], 5000), cut('surf_backwash', [[0.08, 1.804], [1.964, 1.904], [7.832, 2.254], [10.166, 2.394]], 5000))]
calls('beach-wave', waves)
calls('rock-wave', cut('surf_crash', [[0.08, 3.254], [3.414, 2.504], [5.998, 2.554], [10.016, 2.804]], 2600))
calls('hull-knock', cut('hull_slap', [[0.08, 0.554], [0.714, 0.754], [1.548, 0.404], [2.032, 0.5087], [2.6207, 0.406]], 4000))
calls('forest-bird', cut('bird_forest', [[0.08, 1.47], [1.63, 1.45], [3.16, 1.23], [4.47, 1.59], [6.14, 1.55], [7.77, 1.38]]))
calls('tern', cut('tern', [[0.08, 2.1097], [2.2697, 1.85], [4.1997, 2.4098]], 7000))
calls('whale-blow', cut('whale_blow', [[0.08, 2.0057], [3.5789, 1.5137]], 3000))
calls('rock-lift', cut('step_rock', [[0.08, 0.504], [0.664, 0.504], [1.248, 0.504]]))

# ---- calls made here
BELL = ((1, 1), (2.0, .5), (2.76, .35), (5.4, .12))
calls('buoy-bell', [room(lay(4.5, [(0, tone(h, 3.5, 1.5, BELL)), (g, tone(h, 3, 1.7, BELL) * .6)])) for h, g in ((523, 1.1), (494, .9), (523, 1.4))])


def hoot(hz, secs):
    t = np.arange(int(secs * SR)) / SR
    bend = hz * (1 + 0.05 * np.sin(np.pi * t / secs))
    return np.sin(2 * np.pi * np.cumsum(bend) / SR) * np.sin(np.pi * t / secs) ** 0.7


# The ruru's "more-pork": a high hoot, then a lower one.
calls('ruru', [room(lay(2.2, [(0, hoot(a, .24)), (.38, hoot(b, .42))]), .6) for a, b in ((920, 800), (890, 770))])
calls('fog-horn', [room(filt(lay(4, [(0, sum(hoot(h, 2.6) * g for h, g in ((110, 1), (220, .5), (330, .2))))]), 'lowpass', 700), .8)])
calls('drip', [room(tone(h, .9, 16, ((1, 1), (2.3, .2)), .002), 1.2) for h in (1250, 980, 1480, 1120)])
GLASS = ((1, 1), (2.76, .3), (5.4, .08))
calls('glass-chime', [room(lay(3.4, [(i * .27, tone(h, 2.4, 2.2, GLASS)) for i, h in enumerate(c)]), .8) for c in ((1175, 1568, 1319), (1047, 1319, 1760), (1568, 1175, 988))])
# Kalimba notes for good moments: caught, a new kind, a record, the trip is over.
KAL = ((1, 1), (2, .25), (5.8, .06))
G, A, C, D, E_, G2, A2, C2 = 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5
calls('kalimba', [room(lay(2.6, [(i * g, tone(h, 1.8, 3.2, KAL)) for i, h in enumerate(c)]), .5) for g, c in ((.13, (C, E_, G2)), (.12, (C, E_, G2, A2, C2)), (.13, (G, C, E_, C2)), (.2, (G2, E_, D, C)))])

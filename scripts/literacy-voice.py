"""Records Bella saying the literacy questions (public/voice/literacy), and listens back to every clip.

    WRITE_VOICE_LINES=all npx vitest run shared/literacy/voice.test.ts     (writes lines.json)
    ~/kokoro/.venv/bin/python scripts/literacy-voice.py [--part 0/4]     (records the lines without a clip; run the parts side by side)
    ~/kokoro/.venv/bin/python scripts/literacy-voice.py --sounds         (only checks that every word has its sounds)

The weekly spelling words (public/voice/spelling) are recorded the same way: add `--folder spelling`, and write the list with
`WRITE_VOICE_LINES=1 npx vitest run shared/spelling` (docs/plans/spelling-tests/PLAN.md, "Recording a new word").

The sounds of each line come from literacy_say.py, never from Kokoro's own guess. A word by itself comes out clipped ("she" as
"see"), so short lines are said after "The word is" and cut out. Each take is then written down by Whisper, a listening program,
and compared with the line; a take that sounds wrong is said again another way and the best is kept. What still doubted after
that is in public/voice/literacy/doubts-*.txt (not committed): listen to those, or check their sounds by eye (te reo Māori
words are nearly always there, because Whisper only knows English).

Needs the voice files that voice-clips.py lists (KOKORO_DIR), what literacy_say.py lists, `pip install sherpa-onnx`, and
https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2 unpacked in WHISPER_DIR.
"""
import glob
import json
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from literacy_say import sounds, sounds_alone  # noqa: E402

NAME = sys.argv[sys.argv.index('--folder') + 1] if '--folder' in sys.argv else 'literacy'
FOLDER = os.path.join(HERE, '..', 'public', 'voice', NAME)
KOKORO = os.path.expanduser(os.environ.get('KOKORO_DIR', '~/kokoro'))
WHISPER = os.path.expanduser(os.environ.get('WHISPER_DIR', '~/kokoro/sherpa-onnx-whisper-base.en'))
VOICE = 'af_bella'
RATE = 24000
STEP = RATE // 100  # 10 ms
QUIET = 0.006
# How a short line is said, take by take: what goes before it, and the speed.
SHORT = [('ðə wˈɜːd ɪz. ', 0.9), ('ðə nˈɛkst wˈɜːd ɪz. ', 0.85), ('ˌQkˈA. ', 0.85), ('ðə wˈɜːd ɪz. ', 0.75), ('ðə ˈɑːnsə ɪz. ', 0.95)]
LONG = [('', 0.9), ('', 0.84), ('', 0.96)]


def loudness(audio):
    return np.array([np.abs(audio[i:i + STEP]).max() for i in range(0, len(audio), STEP)])


def cut_out(audio, words_before: int):
    """What comes after the lead-in: from the first long pause (there is one after "The word is.")."""
    quiet = loudness(audio) < QUIET
    loud = np.where(~quiet)[0]
    first, last, start = loud[0], loud[-1], loud[0]
    if words_before:
        run = 0
        for i in range(first + 15, last + 1):
            if quiet[i]:
                run += 1
            elif run >= 9:
                start = i
                break
            else:
                run = 0
        else:
            return None
    return audio[max(0, (start - 6) * STEP):(last + 10) * STEP]


def plain(said: str) -> str:
    return re.sub(r'[^\w]|[ˈˌːᵊ]', '', said).replace('ɐ', 'ə')


def letters(text: str) -> str:
    return re.sub(r"[^a-zāēīōū0-9]", '', text.lower())


def apart(a: str, b: str) -> float:
    """How different two strings are: 0 the same, 1 nothing alike."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (x != y))
    return row[-1] / max(len(a), len(b), 1)


class Listener:
    def __init__(self) -> None:
        import sherpa_onnx
        def file(end: str) -> str:
            return glob.glob(os.path.join(WHISPER, '*' + end))[0]
        self.whisper = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=file('encoder.int8.onnx'), decoder=file('decoder.int8.onnx'), tokens=file('tokens.txt'), num_threads=1)

    def hear(self, audio) -> str:
        rest = np.zeros(RATE // 2, 'float32')  # more after, or it runs out of room to write the line down
        stream = self.whisper.create_stream()
        stream.accept_waveform(RATE, np.concatenate([rest, audio.astype('float32'), rest, rest, rest]))
        self.whisper.decode_stream(stream)
        return re.sub(r'\b(\w+)( \1\b)+', r'\1', stream.result.text.strip())  # it stutters on short clips: "feet feet feet"

    def doubt(self, audio, text: str, said: str) -> tuple[float, str]:
        """0 when what is heard is the line, by its letters or by its sounds ("dough" for "doe")."""
        heard = self.hear(audio)
        return self.compare(heard, text, said), heard

    def compare(self, heard: str, text: str, said: str) -> float:
        score = apart(letters(heard), letters(text))
        try:
            score = min(score, apart(plain(sounds(heard)), plain(said)))
        except Exception:  # a word with no sounds: the letters decide
            pass
        return score


def sounds_of(line: dict) -> str:
    """A spelling word comes with its sentence ("from"), which shows how it is said."""
    # The full stop matters: without it the end of a short word is lost ("cage" came out as "kay").
    return sounds_alone(line['text'], line['from']) + '.' if 'from' in line else sounds(line['text'])


def main() -> None:
    with open(os.path.join(FOLDER, 'lines.json')) as f:
        lines = json.load(f)
    part, parts = 0, 1
    if '--part' in sys.argv:
        part, parts = map(int, sys.argv[sys.argv.index('--part') + 1].split('/'))
    if '--sounds' in sys.argv:
        for line in lines:
            sounds_of(line)
        print(f'{len(lines)} lines, every word has its sounds')
        return
    todo = [l for l in lines[part::parts] if not os.path.exists(os.path.join(FOLDER, l['slug'] + '.mp3'))]
    print(f'{len(todo)} lines to record', flush=True)
    import onnxruntime
    import soundfile as sf
    from kokoro_onnx import Kokoro
    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 1 if parts > 1 else 4
    kokoro = Kokoro.from_session(onnxruntime.InferenceSession(os.path.join(KOKORO, 'kokoro-v1.0.onnx'), options), os.path.join(KOKORO, 'voices-v1.0.bin'))
    listener = Listener()
    with open(os.path.join(FOLDER, f'doubts-{part}.txt'), 'a') as doubts:
        for n, line in enumerate(todo, 1):
            text = line['text']
            said = sounds_of(line)
            short = len(plain(said)) <= 14
            best = None
            for lead, speed in SHORT if short else LONG:
                audio, _ = kokoro.create(lead + said, voice=VOICE, speed=speed, is_phonemes=True, trim=False)
                clip = cut_out(audio, len(lead))
                if clip is None:
                    continue
                score, heard = listener.doubt(clip, text, said)
                if lead and score:  # a word by itself is hard to make out: listen to it after its lead-in too
                    after = re.sub(r'^(the (next )?(word|answer) is|okay)\W*', '', listener.hear(audio), flags=re.I)
                    score = min(score, listener.compare(after, text, said))
                if best is None or score < best[0]:
                    best = (score, heard, clip)
                if score <= (0 if short else 0.12):
                    break
            score, heard, clip = best
            sf.write(os.path.join(FOLDER, line['slug'] + '.mp3'), clip, RATE, format='MP3', compression_level=0.8)
            if score > (0 if short else 0.12):
                doubts.write(f'{score:.2f}\t{text}\t{heard}\t{said}\n')
                doubts.flush()
            if n % 50 == 0 or n == len(todo):
                print(f'  {n}/{len(todo)}', flush=True)


if __name__ == '__main__':
    main()

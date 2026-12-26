"""Records a game's read-aloud lines with Kokoro (Apache-2.0, https://github.com/hexgrad/kokoro).

The lines come from public/voice/<game>/lines.json, written by that game's voice test (voiceLines.test.ts, or
voice.test.ts). The games are found by looking for those files, so a new game needs no change here: run
`python3 scripts/voice-clips.py --list` to see them (it needs no Kokoro). Only lines without a clip are recorded,
unless --all is given (use it after changing VOICE, SPEED or SAY_AS).

Kokoro lives outside the repo (it is about 340 MB):
    brew install uv
    mkdir ~/kokoro && cd ~/kokoro && uv venv --python 3.12 .venv
    uv pip install --python .venv/bin/python kokoro-onnx soundfile
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
Then, from the repo:
    ~/kokoro/.venv/bin/python -I scripts/voice-clips.py <game> [--all]
"""
import json
import os
import re
import sys

VOICE = 'af_bella'  # picked by James, 4 Nov 2026
LANG = 'en-us'
SPEED = 0.9
# Folders with their own voice: (voice, speed). The stories' narrator is am_michael, a little slow (James, 21 Nov 2026).
VOICE_FOR = {'stories': ('am_michael', 0.85)}
VOICE_FOR['word-wizards'] = ('bf_emma', 0.85)  # spelling words need "water" and "answer" said the British way, closer to ours than Bella's
VOICE_FOR['word-battle'] = ('bf_emma', 0.85)  # spelling words again, so the same voice as Word Wizards
VOICE_FOR['word-factory'] = ('bf_emma', 0.9)
VOICE_FOR['quest-zuzu'] = ('bf_isabella', 0.9)  # Star Trader quest givers, each in their own voice (James, 21 Nov 2026)
VOICE_FOR['quest-sprocket'] = ('bf_lily', 0.9)
VOICE_FOR['quest-nettle'] = ('am_puck', 0.9)
VOICE_FOR['quest-vex'] = ('bm_george', 0.9)
VOICE_FOR['quest-kai'] = ('af_sky', 0.9)
VOICE_FOR['quest-puddle'] = ('am_eric', 0.9)  # quests 6 to 10 (James, 22 Nov 2026)
VOICE_FOR['quest-gorbo'] = ('am_onyx', 0.9)
VOICE_FOR['quest-zip'] = ('am_fenrir', 0.9)
VOICE_FOR['quest-pippop'] = ('af_nicole', 0.9)
VOICE_FOR['quest-sable'] = ('bf_emma', 0.9)
VOICE_FOR['quest-burrow'] = ('af_sarah', 0.9)  # quests 11 to 15, the Hero quests (plan picks, 1 Dec 2026)
VOICE_FOR['quest-marlo'] = ('bm_lewis', 0.9)
VOICE_FOR['quest-hoot'] = ('bm_fable', 0.9)
VOICE_FOR['quest-ember'] = ('af_kore', 0.9)
VOICE_FOR['quest-coralia'] = ('bf_alice', 0.9)
VOICE_FOR['quest-nibs'] = ('af_jessica', 0.9)  # quests 16 to 20, the Ace quests (plan picks, 16 Dec 2026)
VOICE_FOR['quest-pemberton'] = ('bm_daniel', 0.9)
VOICE_FOR['quest-ziggy'] = ('af_river', 0.9)
VOICE_FOR['quest-dusty'] = ('am_liam', 0.9)
VOICE_FOR['quest-vega'] = ('af_aoede', 0.9)
# Folders read by more than one voice, line by line in lines.json order: Pip (af_nicole) reads pages 1, 3 and 5 of the
# twins' story, Pop (af_bella) pages 2 and 4. Same list as PAGE_READERS in src/games/trader/stories.ts (the voice test checks).
LINE_VOICES = {'quest-pippop': ['af_nicole', 'af_bella', 'af_nicole', 'af_bella', 'af_nicole']}
# Folders spoken with British sounds (a bf_ voice reading en-us says some words the American way).
LANG_FOR = {'word-factory': 'en-gb', 'word-wizards': 'en-gb', 'word-battle': 'en-gb', 'quest-sable': 'en-gb', 'quest-marlo': 'en-gb', 'quest-hoot': 'en-gb', 'quest-coralia': 'en-gb', 'quest-pemberton': 'en-gb'}
KOKORO = os.path.expanduser(os.environ.get('KOKORO_DIR', '~/kokoro'))
VOICES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'voice')

# How Kokoro should say words it gets wrong: te reo Māori names, spelt the way they sound.
SAY_AS = {
    'hāpuku': 'hah-poo-koo',  # Reel Bay (17 Dec 2026)
    'fish live': 'fish liv',  # rhymes with give, not five (James, 18 Dec 2026)
    'Matariki': 'Mah-tah-ree-kee',  # Potion Shop's Matariki bubble (14 Dec 2026)
    'Tūī': 'Too-ee',
    'Kererū': 'Keh-reh-roo',
    'Wētā': 'Wetta',  # the everyday Kiwi way (James, 4 Nov 2026)
    'Ruru': 'Roo-roo',
    'Takahē': 'Tah-kah-heh',
    'Kororā': 'Koh-roh-rah',
    'Hoiho': 'Hoy-ho',
    'Pūkeko': 'Poo-keh-koh',
    'Kākāpō': 'Kah-kah-poh',
    # Tūī's Ten Tree's friends (6 Nov 2026). Kākā after Kākāpō, so the longer name is replaced first.
    'Pīwakawaka': 'Pee-wah-kah-wah-kah',
    'Korimako': 'Koh-ree-mah-koh',
    'Kākā': 'Kah-kah',
    'kete': 'keh-teh',
    # Weka is left as written: Kokoro says it with a short e (wˈɛkə), as James asked on 5 Nov 2026; "Weh-kah" gave a long "way".
    # Te reo numbers (Weka's Stepping Stones and Tūī's Ten Tree): tekau mā whā is "ten and four". Longest first.
    'Tekau mā ': 'Teh-koh mah ',
    'Tekau': 'Teh-koh',
    'whā': 'fah',
    'whitu': 'fee-too',
    'Whitu': 'Fee-too',
    # Te reo: a short i like "pit", then a long "ee" (James, 5 Nov 2026). "Pippee" gives pˈɪpiː; "Peepee" gave two long ees.
    'Pipi': 'Pippee',
    'pipi': 'pippee',
    # Holiday quests (6 Dec 2026). Longest first: Mānawatia before Matariki.
    'Mānawatia a Matariki': 'Mah-nah-wah-tee-ah ah Mah-tah-ree-kee',
    'Matariki': 'Mah-tah-ree-kee',
    'Kotahitanga': 'Koh-tah-hee-tah-ngah',
    'Ka pai': 'Kah pie',
}

ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
TENS = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']


def number(n: int) -> str:
    """Whole numbers to 1999 in words (the games say no others: Beanstalk's wrong pairs reach 1700)."""
    if n <= 10:
        return ONES[n]
    if n >= 1000:
        return 'one thousand' + (' ' + number(n - 1000) if n > 1000 else '')
    if n >= 100:
        rest = n % 100
        return ONES[n // 100] + ' hundred' + (' and ' + number(rest) if rest else '')
    if n < 20:
        return ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'][n - 11]
    return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')


def spoken(text: str) -> str:
    """What Kokoro reads: numbers as words, and "Yes! 5: 3 and 2." as "Yes! Five. Three and two."."""
    text = text.replace(': ', '. ')
    for word, say in SAY_AS.items():
        text = text.replace(word, say)
    text = re.sub(r'(\d+)/(\d+)', r'\1 over \2', text)  # a fraction, 1/2, as "one over two" (Glyph Gates)
    # A decimal, 1.0, as "one point zero": each digit after the point on its own (Bond Match).
    text = re.sub(r'(\d+)\.(\d+)', lambda m: m.group(1) + ' point ' + ' '.join(ONES[int(d)] for d in m.group(2)), text)
    text = re.sub(r'\d+', lambda m: number(int(m.group(0))), text)
    return re.sub(r'(^|[.!?] )([a-z])', lambda m: m.group(1) + m.group(2).upper(), text)


def trimmed(audio, sr: int):
    """Cut the silence at each end, keeping a short breath so the start isn't clipped."""
    import numpy as np
    loud = np.where(np.abs(audio) > 0.01)[0]
    if not len(loud):
        return audio
    pad = int(sr * 0.06)
    return audio[max(0, loud[0] - pad):loud[-1] + pad]


def find_games() -> list[str]:
    """Every game with a public/voice/<game>/lines.json, in alphabetical order."""
    return sorted(d for d in os.listdir(VOICES) if os.path.isfile(os.path.join(VOICES, d, 'lines.json')))


def main() -> None:
    found = find_games()
    if '--list' in sys.argv:
        print('\n'.join(found))
        return
    games = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(games) != 1:
        sys.exit('Which game? One of: ' + ', '.join(found))
    if games[0] not in found:
        sys.exit(f'No public/voice/{games[0]}/lines.json. Games with lines: ' + ', '.join(found))
    if games[0] == 'literacy':
        sys.exit('Use scripts/literacy-voice.py: spelling questions need every sound worked out and listened to.')
    folder = os.path.join(VOICES, games[0])
    redo = '--all' in sys.argv
    with open(os.path.join(folder, 'lines.json')) as f:
        lines = json.load(f)
    todo = [l for l in lines if redo or not os.path.exists(os.path.join(folder, l['slug'] + '.mp3'))]
    voice, speed = VOICE_FOR.get(games[0], (VOICE, SPEED))
    by_line = LINE_VOICES.get(games[0])
    lang = LANG_FOR.get(games[0], LANG)
    print(f'{games[0]}: {len(todo)} of {len(lines)} lines to record with {" and ".join(sorted(set(by_line))) if by_line else voice}')
    if not todo:
        return
    import soundfile as sf
    from kokoro_onnx import Kokoro
    kokoro = Kokoro(os.path.join(KOKORO, 'kokoro-v1.0.onnx'), os.path.join(KOKORO, 'voices-v1.0.bin'))
    for i, line in enumerate(todo, 1):
        who = by_line[lines.index(line)] if by_line else voice
        audio, sr = kokoro.create(spoken(line['text']), voice=who, speed=speed, lang=lang)
        sf.write(os.path.join(folder, line['slug'] + '.mp3'), trimmed(audio, sr), sr, format='MP3', compression_level=0.7)
        if i % 25 == 0 or i == len(todo):
            print(f'  {i}/{len(todo)}')


if __name__ == '__main__':
    main()

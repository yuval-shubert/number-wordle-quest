"""Explicit letter names prevent Hebrew TTS from reading names as common words."""
import re
import unicodedata
import json
import subprocess
from pathlib import Path

# RenikudPlus predicts vowels itself; passing niqqud leaks marks into its IPA.
# The pointed spelling distinguishes the name בֵּית from the word בַּיִת.
# Keep every letter name in sync with the game's curriculum, including finals.
ROOT = Path(__file__).resolve().parents[1]
letters = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import { letters } from './src/curriculum.js'; import { numbers } from './src/math-curriculum.js'; import { gardenWords } from './src/garden-curriculum.js'; console.log(JSON.stringify([...letters,...numbers,...gardenWords.map(word=>({name:word.pointed,ipa:word.ipa}))]));"], cwd=ROOT, text=True))
LETTER_NAMES = {unicodedata.normalize('NFD', letter['name']): letter['ipa'] for letter in letters}
LETTER_NAMES['אלף'] = 'ʔˈalef'

NAME_PATTERN = re.compile(r'(?<![א-ת])(' + '|'.join(re.escape(s) for s in sorted(LETTER_NAMES, key=len, reverse=True)) + r')(?![א-ת\u0591-\u05c7])')
NIQQUD = re.compile(r'[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]')

def phonemize_game_text(text, phonemize):
    """Return a single Hebrew IPA span using the model for non-name fragments."""
    parts = NAME_PATTERN.split(unicodedata.normalize('NFD', text))
    result = []
    for index, part in enumerate(parts):
        if index % 2:
            result.append(LETTER_NAMES[part])
        elif part:
            # Use a space at a letter-name boundary, preserving original punctuation.
            plain = NIQQUD.sub('', part)
            result.append(re.sub(r'</?he>', '', phonemize(plain)))
    return '<he>' + re.sub(r'\s+', ' ', ' '.join(result)).strip() + '</he>'

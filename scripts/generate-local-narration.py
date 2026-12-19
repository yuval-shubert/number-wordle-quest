"""Run with .local-tts/BlueTTS/.venv/bin/python scripts/generate-local-narration.py.
Default: make three voice samples. --voice noa --apply: generate Noa's game clips.
"""
import argparse
import json
from pathlib import Path
import subprocess
import time
from tempfile import TemporaryDirectory
import numpy as np
import soundfile as sf
from blue_onnx import BlueTTS, load_voice_style
from hebrew_pronunciation import phonemize_game_text

ROOT = Path(__file__).resolve().parents[1]
INSTALL = ROOT / '.local-tts' / 'BlueTTS'
parser = argparse.ArgumentParser(description='Generate Hebrew game audio locally with BlueTTS')
parser.add_argument('--clip', action='append', help='Generate only the specified clip ID (repeatable)')
parser.add_argument('--voice', choices=['noa', 'maya', 'shira'], default='noa')
parser.add_argument('--apply', action='store_true', help='Generate all game clips for the selected voice')
parser.add_argument('--only-garden', action='store_true', help='Generate Butterfly Garden audio')
parser.add_argument('--only-word-guidance', action='store_true', help='Regenerate word introductions and drag guidance')
parser.add_argument('--only-math', action='store_true', help='Only regenerate number and math narration')
parser.add_argument('--only-feedback', action='store_true', help='Only regenerate word-building sound feedback')
parser.add_argument('--all-voices', action='store_true', help='Generate game clips for all three selectable voices')
args = parser.parse_args()
clips = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import { narrationClips } from './src/narration-clips.js'; console.log(JSON.stringify(narrationClips));"], cwd=ROOT, text=True))
if args.clip:
    requested = set(args.clip)
    clips = [clip for clip in clips if clip['id'] in requested]
    if {clip['id'] for clip in clips} != requested:
        raise SystemExit('Unknown audio clip ID')
if args.only_garden:
    clips = [clip for clip in clips if 'garden-' in clip['id']]
if args.only_word_guidance:
    clips = [clip for clip in clips if clip['id'].startswith('word-order-') or (clip['id'].startswith('word-') and clip['id'].endswith('-intro')) or clip['id'] == 'build-hint']
if args.only_math:
    clips = [clip for clip in clips if clip['id'].startswith('math-')]
if args.only_feedback:
    clips = [clip for clip in clips if clip['id'].startswith('word-feedback-')]
model = INSTALL / 'bluev3_onnx'
# Bundle voices must match the downloaded model version.
voices = model / 'voices'
tts = BlueTTS(onnx_dir=str(model / 'onnx'), style_json=str(voices / f'{args.voice}.json'),
              config_path=str(INSTALL / 'config' / 'tts.json'), providers=['CPUExecutionProvider'])
game_audio = args.apply or args.all_voices or args.only_word_guidance or args.only_math or args.only_feedback or bool(args.clip) or args.only_garden
selected_voices = ['noa', 'maya', 'shira'] if args.all_voices else [args.voice]
jobs = [(v, c['id'], c['text'], c.get('parts')) for v in selected_voices for c in clips] if game_audio else [
    (v, v, 'שלום חברים! כל הכבוד! כתבתם אלף. איזה קסם! בואו נמשיך להרפתקה הבאה.', None)
    for v in ['noa', 'maya', 'shira']]
with TemporaryDirectory(prefix='letter-quest-speech-') as scratch:
    for voice, name, text, parts in jobs:
        output = ROOT / 'public' / ('audio/he/' + voice if game_audio else 'voice-samples')
        output.mkdir(parents=True, exist_ok=True)
        started = time.monotonic()
        style = load_voice_style([str(voices / f'{voice}.json')])
        def phonemize(fragment):
            return phonemize_game_text(fragment, lambda value: tts.tts.g2p.phonemize(value, lang='he'))
        if parts:
            fragments = [part['ipa'] if 'ipa' in part else phonemize(part['text']).removeprefix('<he>').removesuffix('</he>') for part in parts]
            phonemes = '<he>' + ' '.join(fragments) + '</he>'
        else:
            phonemes = phonemize(text)
        samples, rate = tts.synthesize(phonemes, lang='he', text_is_phonemes=True, speed=0.9, style=style)
        if not np.isfinite(samples).all() or len(samples) < rate // 4 or np.max(np.abs(samples)) < .001:
            raise RuntimeError(f'Invalid audio for {name}')
        wav = Path(scratch) / f'{voice}-{name}.wav' if game_audio else output / f'{name}.wav'
        sf.write(wav, samples, rate, subtype='PCM_16')
        if game_audio:
            encoded = Path(scratch) / f'{voice}-{name}.m4a'
            subprocess.run(['/usr/bin/afconvert', '-f', 'm4af', '-d', 'aac@44100', '-c', '1', '-b', '64000',
                            str(wav), str(encoded)], check=True)
            encoded.replace(output / f'{name}.m4a')
            wav.unlink()
        print(f'{name}: {len(samples)/rate:.1f}s audio, generated in {time.monotonic()-started:.1f}s → {output}', flush=True)

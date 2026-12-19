import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from hebrew_pronunciation import phonemize_game_text, letters

class LetterPronunciationTests(unittest.TestCase):
    def test_every_letter_name_has_a_complete_pronunciation_override(self):
        for letter in letters:
            self.assertEqual(phonemize_game_text(letter['name'], lambda s: s), '<he>' + letter['ipa'] + '</he>')

    def test_alef_has_a_vowel_and_first_syllable_stress(self):
        for spelling in ['אלף', 'אָלֶף']:
            self.assertEqual(phonemize_game_text(spelling, lambda s: s), '<he>ʔˈalef</he>')

    def test_names_are_distinct_from_house_word(self):
        result = phonemize_game_text('בֵּית. בַּיִת. גִּימֶל', lambda s: s)
        self.assertIn('bˈet', result)
        self.assertIn('בית', result)
        self.assertIn('ɡˈimel', result)

    def test_niqqud_never_reaches_the_pronunciation_model(self):
        received = []
        phonemize_game_text('אָלֶף. אַרְנָב', lambda s: received.append(s) or s)
        self.assertTrue(received)
        self.assertTrue(all(not any('\u0591' <= ch <= '\u05c7' for ch in s) for s in received))

    def test_letter_names_do_not_merge_with_surrounding_words(self):
        result = phonemize_game_text('כתבתם אָלֶף. איזה קסם!', lambda s: '<he>' + s.strip() + '</he>')
        self.assertEqual(result, '<he>כתבתם ʔˈalef . איזה קסם!</he>')

    def test_does_not_change_letters_inside_other_words(self):
        self.assertEqual(phonemize_game_text('מאלף', lambda s: s), '<he>מאלף</he>')

if __name__ == '__main__':
    unittest.main()

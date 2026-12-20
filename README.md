# אי האותיות והמספרים · Letter Quest

A Hebrew-first learning adventure for ages 4–6, built for iPad, Apple Pencil, touch, and mouse.

## Four adventures

- **מסע האותיות:** all 22 Hebrew block letters and five final forms, across six themed stations. Ordered tracing, stroke demonstrations, optional lighter guides, and a collectible for every letter.
- **הרפתקת המילים:** 12 quests with two-, three-, and four-letter words. A quest unlocks after its written letters have been practised, including final forms. Drag letters into slots from right to left, then trace the entire word. Wrong letters and out-of-order drops get specific spoken guidance. Correct placements get beginning/middle/end sound feedback for that word, including soft ב/פ and vowel ו. Tap a tile and then a slot as an alternative to dragging.
- **גינת המספרים:** count and trace numbers 0–10, plus 18 addition/subtraction quests within ten. Join apple groups or give apples away, count the remaining objects once each, then choose the result. Wrong answers get encouragement and another attempt. Includes adding zero and taking all objects away; no negative results.

- **גינת הפרפרים:** two immediately available garden quests. Learn זחל, עלה, כנף, פרפר, נמלה, and דבורה: practise missing letters inside the quest, drag the word together, then trace it. Each completed word grows a flower; the letter practice also earns existing alphabet rewards. Count and trace 0–10 with caterpillars, butterflies and ladybugs, then optionally try six butterfly addition/subtraction activities within five. Completing all eleven numbers reveals a butterfly. Friendly local SVG illustrations; the garden excludes cockroaches.

Keep the two original explorers or use the profile button → **פרופיל חדש** to create more with a name and an animal, insect, or flower icon. Profiles save their own completed letters, words, numbers, exercises, garden rewards, and voice choice. Original POC progress migrates automatically. Replaying a lesson never duplicates its reward. The collection’s **ניקוי האוסף** button opens a confirmation naming the selected explorer. Confirming resets that explorer’s progress in all adventures including both garden quests, while preserving their voice choice and the other explorer’s progress. Cancel or Escape closes the prompt without clearing anything.

## Bonus playground

Every completed letter, whole word, number, or arithmetic task offers **למשחק הבונוס**, including garden preparation letters and repeated learning practice. Rewards are saved first. Each task unlocks one round: finishing, losing, or closing it returns to learning, with no retries or chain of games.

Seven games are selected from a separate shuffled bag for each explorer. All seven appear once before reshuffling, with no immediate repeat between bags. Selection happens only when Play is pressed; skipping the reward does not consume a selection. The bag resets on page reload; learning progress is preserved.

| Game | Task |
| --- | --- |
| קופצים בגינה | Jump over logs and collect leaves. Speed gradually rises from 220 to 330 scene units/second. A collision ends the round. |
| חברים מעופפים | Tap eight butterflies/ladybugs and watch them fly to flowers, with +1 and an eight-flower progress row. |
| מאכילים ארנבים | Give carrots to eight rabbits appearing in four burrows. Rabbits visibly receive their carrots and hop away. |
| הצב בדרך לים | Drag sideways or use arrows to avoid rocks, collect stars, and reach the sea. |
| הרפתקת הדג הקטן | Drag in the water or use four arrows to collect eight bubbles and avoid jellyfish. |
| בועות התמנון | Pop eight sparkling star bubbles. Ordinary bubbles pop without points and give a gentle hint. |
| צוות הגורים המצילים | Steer an original puppy rescue vehicle through three lanes using arrows or swipes. Avoid cones, collect badges, and reach the rescue. |

Rounds last at most 25 active seconds, ending early on completed collection goals or collisions. Timed-out collection tasks receive encouragement without claiming the goal was completed. All games have Hebrew instructions, visible feedback, selected-voice narration, pause/early-exit controls, and automatic background pausing. Reduced-motion mode keeps tapping targets stationary and replaces scrolling obstacle games with three-second route decisions. Pointer positions, drawing and collision checks share the same coordinates.

New games use pure seeded simulations in `src/playground-games.js`, original SVG artwork, and React scenes. The existing runner/insect simulations remain in `src/bonus-game.js`. All recordings ship with the site; no backend or game engine is required.

## Run locally and open on iPad

```sh
npm install
npm run dev -- --port 5180 --strictPort
```

Open the **Network** URL printed by Vite in iPad Safari on the same Wi-Fi. The Mac must stay awake and the server must remain running. A changing local IP address will change that URL.

In Safari choose **Share → Add to Home Screen**, enable **Open as Web App** if offered, and name it אי האותיות והמספרים. The project includes an app manifest, PNG icons, an Apple touch icon, and standalone settings. No Apple developer account is required. This installation opens the game's website; it does not remove the need for hosting.

## Deploy to GitHub Pages

The repository `yuval-shubert/number-wordle-quest` is configured for:

**https://yuval-shubert.github.io/number-wordle-quest/**

1. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. A public repository is required on GitHub Free.
2. Commit and push the project changes to `main`.
3. The **Deploy game to GitHub Pages** workflow tests the game, builds it, checks the repository URLs and audio, then publishes `dist`. Every push to `main` redeploys automatically; it can also be run from the Actions tab. Runs are labeled **Deploy game to GitHub Pages · #<run number> · main**, with **Build and test game** followed by **Publish to GitHub Pages**. A local commit must be pushed before GitHub can deploy it; pushing multiple commits together starts one deployment for the latest commit.
4. After the workflow succeeds, open the published URL in iPad Safari and add that address to the Home Screen.

The workflow uses Node 24 and the bundled recordings. It never needs to download or run the speech model, and does not require a custom API token. Existing local voice and progress settings belong to the local website's origin; select a voice and start the hosted save on the new address.

To check the exact Pages build locally:

```sh
npm run build:pages
npm run check:pages
npm run preview:pages
```

Open the preview URL ending in `/number-wordle-quest/`. The Pages mode sets Vite's base URL to that repository path. The verifier checks HTML assets, the manifest's start URL and scope, icons, HTTP audio loading in all four voices, and byte-for-byte preservation of every recording. If the repository is renamed, update the path in `vite.config.js` and the verifier.

Development (`npm run dev`) and the normal build (`npm run build`) still use `/`, so the app can also be deployed to Vercel or another root-based host with build command `npm run build` and output directory `dist`. No backend or runtime speech model is required. There is currently no offline cache or service worker.

Setup follows the [Vite GitHub Pages deployment guide](https://vite.dev/guide/static-deploy.html#github-pages).

## Checks

```sh
npm test
python3 -m unittest discover -s tests -p 'test_*.py'
npm run build
npm run preview
```

Checks cover the alphabet, tracing geometry, RTL word layout, duplicate letter tiles, ordered drop acceptance and hit testing, word-specific phonics, all math state transitions, zero results, per-child persistence and POC migration, narration coverage, and audio assets in all four voices. Physical iPad drawing, dragging, palm behavior, and audio pronunciation still need a hands-on review.

## Voices and local generation

The header's **הקול שלנו** picker offers **נועה** (default), **מאיה**, **שירה**, and **כרמית**, with a preview button. All narration ships as M4A assets, so the iPad needs neither a model nor a TTS account. The game never falls back to browser speech synthesis.

BlueTTS lives in the ignored `.local-tts/BlueTTS` directory with its own Python environment. After downloading the model, generation runs offline:

```sh
# Comparison samples, opened via public/voice-samples/index.html
npm run voices:preview

# Regenerate all game prompts for the three BlueTTS voices
HF_HUB_OFFLINE=1 npm run voices:apply -- --all-voices

# A single voice or a selected group of changed prompts
npm run voices:apply -- --voice noa --only-feedback
npm run voices:apply -- --all-voices --only-word-guidance
npm run voices:apply -- --all-voices --only-math
HF_HUB_OFFLINE=1 npm run voices:apply -- --all-voices --only-garden
npm run voices:apply -- --all-voices --clip word-locked-hint

# Native macOS Carmit alternative (also accepts --only-feedback,
# --only-word-guidance, --only-math, or --clip <id>)
node scripts/generate-narration.mjs
node scripts/generate-narration.mjs --only-garden
# Resume an interrupted Carmit garden export without repeating completed files:
node scripts/generate-narration.mjs --only-garden --missing-only
```

Audio generation uses temporary files outside `public`, then replaces each M4A atomically. Finish generation before making a release build so it includes all updates. Bump the audio revision in `src/narration.js` when changing existing clips.

`scripts/hebrew_pronunciation.py` supplies explicit letter/number-name pronunciations and strips vowel marks before passing ordinary text to RenikudPlus. Silent final ה in garden words is explained as silent and followed by the whole-word pronunciation. Word-sound clips provide separate IPA segments so, for example, ב in לב is /v/ rather than /b/. The Carmit generator uses written Hebrew sound cues instead of IPA. Review the resulting recordings by ear before a public release.

Reproduce the local model setup with [BlueTTS](https://github.com/maxmelichov/BlueTTS) (MIT):

```sh
git clone https://github.com/maxmelichov/BlueTTS.git .local-tts/BlueTTS
git -C .local-tts/BlueTTS checkout 6ff5ed0cd2df86803fb7054b7ac2b4a051d33795
cd .local-tts/BlueTTS
uv sync --extra hebrew
uv run python -c "from huggingface_hub import snapshot_download; snapshot_download('notmax123/BlueV3-onnx', revision='e9fbcd90b01e0f265c176ce00533bb14fc329944', allow_patterns=['onnx/*', 'voices/*', 'frontend/*'], local_dir='bluev3_onnx')"
```

## Content and implementation

- Curriculum: `src/curriculum.js`, `src/math-curriculum.js`, and `src/garden-curriculum.js`.
- Garden quests and illustrations: `src/GardenAdventure.tsx` and `src/GardenArt.tsx`.
- Shared countable objects: `src/CountingObjects.tsx`; existing apple activities keep their original theme.
- Tracing: `src/TraceBoard.tsx` and `src/tracing.js`.
- Drag-and-drop words: `src/WordBuilder.tsx` and `src/word-building.js`.
- Math interactions: `src/MathAdventure.tsx` and `src/math-activity.js`.
- Saved progress and migration: `src/progress.js`.
- Audio text and playback: `src/narration-clips.js` and `src/narration.js`.

Letter and digit guides are handcrafted centerlines. Have a Hebrew early-years teacher review their shapes, stroke order, and the phonics recordings before using this as a writing curriculum. This is guided tracing rather than independent handwriting recognition; lighter-guide mode changes the visual help, not the path checks.

Progress is local to each browser/device and can disappear when its data is cleared. There is no child account or cross-device sync. The Hebrew typeface loads from Google Fonts with a system-font fallback. Regenerate app icons with `python3 scripts/generate-app-icons.py`.

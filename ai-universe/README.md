# AI Universe (week 3)

An offline Android app that explains AI with short, interactive 3D explainers.
Weeks 1 to 3 of the build plan are in: the 3D "AI universe" home screen in a
native Android shell, the explainer player, one pilot explainer (Attention),
the quiz, and saved progress (XP, levels, streak).

Stack: React 19, Vite, three.js + React Three Fiber, Capacitor 9 (Android).
Everything, fonts included, is bundled into the app. It needs no internet.

## What's in week 1

- **Home screen:** Planet LLM with its 6 moons on a 3D orbit you can drag to rotate.
  Tap a moon to see it on the card. Image AI and Agents show as "soon" planets.
- **Top bar:** level, XP and streak (sample values for now; saved progress comes in week 3).
- **FPS meter:** the green or red badge under the title. Tap it for draw calls,
  triangles and pixel ratio. It ignores the first 2 seconds, then reports the
  lowest second of the last 10.
- **Android project** in `android/`, locked to portrait, with a dark background.

## What's in week 2

- **Player:** opens when you tap the Attention moon, then "Watch the pilot".
  Play/pause, ±10 s, speed (1×, 1.25×, 1.5×, 0.75×), captions on/off and a scrubber
  with a tick per beat. Drag the 3D view sideways to look around. It pauses when the
  app goes to the background.
- **Hotspots:** numbered dots in the scene. Tapping one pauses and opens a short card.
- **Attention pilot (90 s, 7 beats):** "it" sends a beam to every word, the beams
  thicken by score, the scores become percentages, and "it" blends in "cat".
  Scores are illustrative. Captions stand in for narration until it is recorded
  (set `audio` in `script.js`; the player then follows the audio's clock).
- **Android back button** leaves the player, then closes the app.
- The other moons say "Coming soon" until their explainers exist.

## What's in week 3

- **Quiz:** 3 questions after an explainer. Tap an answer to see right or wrong and
  why, then move on. It opens from the end card, or from the bar under the player
  once the explainer has been watched to the end.
- **"Moon explored" screen:** quiz score, XP earned, streak, level bar, and the
  Planet LLM badge progress (moons explored out of 6).
- **Saved progress** on the phone (localStorage, kept between launches, never sent anywhere):
  - +30 XP the first time an explainer is watched to the end; +20 XP the first
    time its quiz is 3 of 3. Replays earn nothing extra.
  - A new level every 200 XP (Newcomer, Stargazer, Explorer, …).
  - Streak: days in a row with at least one explainer or quiz. Missing a day resets it.
- **Home** now uses the saved progress: watched moons turn cyan, the next moon with
  an explainer pulses, and the top bar shows real level, streak and XP.
- **Android back button** goes back one screen, and closes the app from Home.
- **Reset progress (testing):** open the FPS badge on Home, then tap "Reset progress".
- `npm test` checks the streak, level and XP rules.

## Run it in a browser

Needs Node 24 or newer (Capacitor 9 requires it).

```bash
npm install
npm run dev
```

Open the address it prints. To try it on your phone over Wi-Fi, open the
"Network" address on the phone's browser.

## Build the Android app

You need [Android Studio](https://developer.android.com/studio) (it installs the
Android SDK) and Node 24+.

```bash
npm install
npm run android
```

That builds the web app, copies it into `android/`, and opens Android Studio.
Then plug in your phone with USB debugging on and press Run, or use
**Build › Build App Bundle(s) / APK(s) › Build APK(s)** to get an APK you can
share. After any code change, run `npm run sync` and press Run again.

## Gate 1 check: 30 fps on a cheap phone

Do this on the cheapest Android phone you can borrow (₹10,000 class, about 2022).
The FPS badge shows on Home (under the title) and in the player (top right of the
3D view). Each screen measures on its own and ignores its first 2 seconds.
**pass** means the slowest second in the last 10 was at least 30 fps.

1. Install the debug APK and open the app.
2. **Home, idle:** wait 15 seconds, then read the badge.
3. **Home, dragging:** drag the universe around for 10 seconds, then read it again.
4. **Player:** tap "Land here" on Attention. Read the badge at about 0:15, then drag
   to 0:40 (thick beams) and read it after 10 seconds, then drag to 1:20 (all beams).
5. Tap the badge for draw calls, triangles and pixel ratio, and write them down.
6. Optional: does the phone get warm after the full 90 seconds?

| Phone | Home idle | Home dragging | Player 0:15 | Player 0:40 | Player 1:20 | Pixel ratio | Pass? |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |

If it fails: first cap the pixel ratio at 1.5 (`dpr={[1, 1.5]}` on the `Canvas` in
`src/App.jsx` and `src/player/Player.jsx`), then lower the star count in
`src/scene/Universe.jsx`.

To hide the meter in a build: `VITE_SHOW_PERF=false npm run sync`.

## Where things are

| Path | What it is |
| --- | --- |
| `src/scene/Universe.jsx` | The 3D scene: planet, orbit, moons, stars, camera fit |
| `src/ui/HomeOverlay.jsx` | Top bar, moon card, bottom navigation |
| `src/data/universe.js` | Planet and moons (content only) |
| `src/perf/PerfMeter.jsx` | FPS probe and badge |
| `src/player/` | Player screen, master clock, animation helpers, hotspots |
| `src/explainers/index.js` | Which moons have an explainer (loaded on demand) |
| `src/explainers/attention/` | `script.js` (beats, captions, hotspots, quiz) and `Scene.jsx` (what moves) |
| `src/data/progress.js` | Saved XP, levels, streak and explored moons (the rules live here) |
| `src/screens/Quiz.jsx`, `src/screens/Reward.jsx` | Quiz and "Moon explored" screens |
| `tests/progress.test.mjs` | Checks for the progress rules (`npm test`) |
| `src/three/DomLabel.jsx` | Light text labels pinned to 3D points (used instead of drei's `Html`) |
| `capacitor.config.json` | App id `com.aiuniverse.app`, name, web folder |

# AI Universe (week 1)

An offline Android app that explains AI with short, interactive 3D explainers.
This folder is week 1 of the build plan: the 3D "AI universe" home screen running
inside a native Android shell, with an FPS meter for the first go/no-go check.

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

1. Install the debug APK and open the app.
2. Leave it on the home screen for 15 seconds. The badge should read **pass**
   (lowest second in the last 10 is at least 30 fps).
3. Drag the universe around for 10 seconds and check the badge again.
4. Tap the badge and note the numbers below.

| Phone | fps idle | fps while dragging | Pass? |
| --- | --- | --- | --- |
|  |  |  |  |

If it fails: first try capping the pixel ratio at 1.5 (`dpr={[1, 1.5]}` in
`src/App.jsx`), then lower the star count in `src/scene/Universe.jsx`.

To hide the meter in a build: `VITE_SHOW_PERF=false npm run sync`.

## Where things are

| Path | What it is |
| --- | --- |
| `src/scene/Universe.jsx` | The 3D scene: planet, orbit, moons, stars, camera fit |
| `src/ui/HomeOverlay.jsx` | Top bar, moon card, bottom navigation |
| `src/data/universe.js` | Planet, moons and sample progress |
| `src/perf/PerfMeter.jsx` | FPS probe and badge |
| `capacitor.config.json` | App id `com.aiuniverse.app`, name, web folder |

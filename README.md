# Motorcycle Test 機車筆試

Study app for the Taiwan motorcycle (scooter) licence written test.
Uses the 2026 English question bank from the Highway Bureau (808 questions in 41 lessons), plus 126 hazard questions with the official videos and 120 situation questions.

## Files

| File | What it is |
|---|---|
| index.html | The whole app (screens, styles, code) |
| bank2026.json | Questions and answers |
| why2026.json | One short reason for every answer, by question number |
| bank2026-img.json | Sign and picture images for the questions |
| snd/ | Sound effects, the same as in the Chinese app |
| film.js, film/ | The two short films in the menu. film/ holds app screens, made by src/film-shots.py |
| manifest.json, icon-*.png | Lets the phone install it as an app with the Bao icon |
| sw.js | Lets the app open without internet after the first visit |

## Put it online with GitHub Pages (free)

1. On GitHub, create a new **public** repository, for example `scooter-test`.
2. Upload all files in this folder to it (Add file → Upload files), or clone it to your PC and push.
3. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main, folder: / (root) → Save**.
4. After a minute the app is live at `https://YOUR-USERNAME.github.io/scooter-test/`.

## Install on iPhone

Open the link in **Safari** → Share button → **Add to Home Screen** → Add.
It opens full screen with its own icon, like a normal app.

## Updating

Change the files on your PC, then commit and push. GitHub Pages updates in about a minute.
Open the app once with internet and it picks up the new version.
Your progress (lessons, mistakes, stars, reviews) stays saved on the phone between updates.

## Auto update
When you push a new version, also change the number in `version.json` (for example `{"b":"b2"}`) to match `BUILD` at the top of the script in `index.html`. The app on your phone then reloads itself to the new version when you open it.

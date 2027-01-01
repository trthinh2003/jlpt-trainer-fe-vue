# JLPT Trainer Frontend

**English** | [日本語](README.ja.md) | [Tiếng Việt](README.vi.md)

The JLPT Trainer learning interface, built with Vue 3, the Composition API, TypeScript, and Vite. The app uses the companion [ASP.NET Core backend](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md).

| Vocabulary catalog | Grammar catalog | N5 path |
| :---: | :---: | :---: |
| [![Vocabulary catalog](docs/screenshots/vocabulary.jpg)](docs/screenshots/vocabulary.jpg) | [![Grammar catalog](docs/screenshots/grammar.jpg)](docs/screenshots/grammar.jpg) | [![N5 path](docs/screenshots/path-n5.jpg)](docs/screenshots/path-n5.jpg) |
| **Grammar in an N4 lesson** | **N3 path** | **N2 path** |
| [![Grammar in an N4 lesson](docs/screenshots/path-n4.jpg)](docs/screenshots/path-n4.jpg) | [![N3 path](docs/screenshots/path-n3.jpg)](docs/screenshots/path-n3.jpg) | [![N2 path](docs/screenshots/path-n2.jpg)](docs/screenshots/path-n2.jpg) |

The screenshots use sample data. Select an image to enlarge it.

No account is needed to browse vocabulary, kanji and grammar, take the placement quiz, try the first lessons of each path and hold one conversation. Everything else opens after signing in, and what was tried moves into the account.

## Language settings

Use the globe in the header or on the sign-in screen to choose English or Vietnamese. The app starts with the first supported browser language and remembers your choice on this device. Under **Card meanings**, follow the interface, choose either language, or show both.

The bundled glossary covers the vocabulary, kanji, grammar and example sentences of the study catalog, and loads only when you show English meanings. Entries you add or edit keep their original text until the glossary has them. If two quiz choices share an English meaning, each one also shows its original. A quiz keeps all its original choices if any of them has no translation. Search and editing use the original catalog text.

When adding UI text, add its Vietnamese source and English translation to [en.json](src/shared/i18n/en.json) and call `tr` where the text is displayed. Keep the Japanese prompt, original meaning and English translation together in [glossary.json](src/shared/i18n/glossary.json), and translations of example sentences in [examples.en.json](src/shared/i18n/examples.en.json). Run `npm test` and `npx playwright test e2e/language.spec.ts` to verify switching and scoring.

## Study paths from N5 to N2

Open **Path** for N5 (`/n5`), N4 (`/n4`) or N3 (`/n3`). N5 has 52 lessons: the kana, seven stages that follow lessons 1–25 of Minna no Nihongo, and a mock test with JLPT-style questions. N4 has 44 lessons: eight stages that follow lessons 26–50, and a mock test. N3 has 59 lessons: nine stages that group the grammar by meaning, such as causes or suppositions, and a mock test. Each lesson has new words, kanji with a writing pad, grammar with examples, and about 10 to 20 exercises: choosing meanings, listening, filling in particles, ordering sentences and reading short texts. These three paths cover every N5–N3 kanji and grammar point in the catalog and about 1,500 words. The example sentences are original.

N2 (`/n2`) opens with **The book swap**, six original lessons and a checkpoint with a new reading. Explanations are available in Vietnamese and English. The lessons work before catalog import. To save all new items as review cards, a catalog manager must import the three N2 workbooks. Audio falls back to the device’s Japanese voice when a recording is missing.

Lessons can be taken in any order. A missed question can be retried and appears again at the end of the lesson. Progress is saved to your account, so another device opens at the same lesson. Without a connection you can keep going, and the browser sends your progress once it is back online. Cards join the review deck only when you add them, one by one or a whole lesson at once.

The list of lessons is in [outline.ts](src/features/path/outline.ts), the bilingual content in [content](src/features/path/content), and the interface text in [path.en.json](src/shared/i18n/path.en.json). Write the right answer of an exercise first. [questions.ts](src/features/path/questions.ts) mixes the options. `npm test` checks readings, translations and duplicate answers.

## Kotoba Battle

Sign in and open **Games** in the header.

- **Solo** — Open `/battle` and choose **Sample** for a local practice round, or pick N5, N4 or N3 to play from the catalog. Three correct answers in a row trigger a stronger hit. You can practice due cards and add missed words to review after the round.
- **Friends** — Open `/battle/friends` with two accounts. Share the six-character room code and both press **I’m ready**. Each player answers at their own pace.
- **Monkey climb and lantern festival** — `/battle/climb` moves Saru up one branch per right answer. In `/battle/lanterns` you run to the lantern with the right meaning.
- **Timer** — Rounds last until someone falls. To race the clock, pick 1, 2, 3 or 5 minutes under **Time** before you start. In a friend room, the host’s choice applies to both players.
- **Word race** — In `/battle/race`, four lanes carry four meanings. Steer into the right lane before the gate to speed up. The wrong lane makes the kart skid. The whole race waits until you pick a lane. There are four tracks, three rivals and a view from the driver's seat.
- **Word garden** — Open `/battle/garden` to grow six flowers at your own pace. Due cards come first, a missed word returns after two others, and touching a flower shows its reading, meaning and example. The review schedule stays unchanged.
- **Yokai night stall** — In `/battle/yatai`, eight guests from Japanese folklore order aloud. Set out the right dishes in the right number. A guest who gets the wrong tray says in Japanese what to change, and the second mistake shows readings and a translation. Orders use N5, N4 or N3 grammar. Without recordings or a Japanese voice on the device, guests write their orders.
- **Result picture** — After a round, **Create result image** draws a picture with your character, score and remembered words. It is made in the browser and is ready to download or share.
- **Sound** — Each game has its own music and effects, with two buttons at the top to turn them on or off. The music was written for this project and every sound is synthesized in the browser, so the repo contains no audio files. The tunes are in [tunes.ts](src/shared/audio/tunes.ts) and the effects in [cues.ts](src/shared/audio/cues.ts).
- **Full screen** — The button in the top right corner enlarges the stage and hides the browser bars. It stays on while you move between games. iPhones keep the browser bars.
- **Customization** — Choose from twelve characters, try an outfit and preview an attack. Saru has four outfits of its own. Settings stay in this browser. Both players use the same scoring rules.

## Conversations

Open **Practice**, then **Conversations** (`/kaiwa`). The store clerk talks to everyone, the others after signing in. You walk your character through a place and talk to the people there. Each conversation has a task, such as buying two rice balls or asking for directions.

- **Places** — **Station street** by day has a store clerk, a florist, a classmate, an old lady, a police officer and a station attendant. **Festival night** has a dango seller, a mask seller, a ramen cook, a friend in yukata and an officer on duty. **Station platform** in the morning rush has a colleague, your manager, a kiosk seller, a platform attendant and an elderly man on his way to his grandchild. **Temple path** in autumn has a tea house, a visitor with a camera, a lost little boy, a gardener and a monk.
- **Level** — Everybody has one conversation for N5 and one for N4. Choose a level or **Mixed**. At first it follows the level of your learning path.
- **Moving** — `W` `A` `S` `D` or the arrow keys run, `Shift` dashes, `C` switches to walking, the mouse turns the camera and its wheel zooms. Press `E` near somebody to talk. On a phone, the left thumb walks from wherever it lands: a small push walks, a full push runs. Swipe anywhere else to look around and pinch to zoom.
- **Mini map** — shows the street from above, where you look, and who is still waiting for you.
- **Answering** — Listen first, then pick the most natural of three replies with the mouse or `1` to `3`. A reply that is rude or slightly off still gets a friendly reaction, and a short note explains why.
- **2D version** — **Lighter 2D version** has the same conversations without walking. Devices that cannot draw the 3D scene switch to it by themselves. Finished conversations are saved to your account, count as a study day, and their words can go straight into your review queue.

The conversations are in [talks](src/features/kaiwa/talks), one file for each place. Each turn needs one natural answer, and `npm test` checks that and the readings.

## Voices

The speaker buttons, the guests of the stall and the people you talk to play recordings made with [VOICEVOX](https://voicevox.hiroshiba.jp/). Lessons mix two female voices and a male voice of VOICEVOX Nemo, and each character has a voice of their own. In conversations, your replies are read by a girl or a boy to match the character you picked. A line without a recording is read by a Japanese voice on the device.

The recordings are not in this repository. They belong in the `voice/` folder, which Vite serves during development. On a server, publish that folder at `/voice`. To make them:

1. Download the ONNX Runtime, the Open JTalk dictionary and the voices named in [record.py](scripts/voice/record.py) from [VOICEVOX CORE](https://github.com/VOICEVOX/voicevox_core) into one folder, and read the terms that come with them. Install its Python package and `lameenc`.
2. List the lines, then record them. The optional `library.json` adds the words and examples of the catalog. A run that stops continues where it left off, and about 17,500 clips take five hours on a laptop.

   ```powershell
   node scripts/voice/lines.mjs lines.json library.json
   python scripts/voice/record.py lines.json C:\voicevox voice
   ```

## Credits and licenses

JLPT Trainer is built on other people’s work. [Third-party notices](public/THIRD-PARTY-NOTICES.md) credit the voices, study data, stroke shapes, fonts, pictures, packages and tools, with their licenses. The app shows the same credits at `/credits`. Before you add data, a voice, a picture or a package, check that its license allows this use and add it to the notices.

Deploy `THIRD-PARTY-NOTICES.md`, `dependency-licenses.md` and `tatoeba-sentences.tsv` from `dist/` with the app.

## Run locally

The frontend requires Node.js 20.19+ or 22.12+. The API requires the .NET SDK specified in its README.

1. Use a separate terminal for the API. Set up PostgreSQL and JWT, apply the database migrations, and start the API with the HTTPS profile on port `7017`. The `cd` command assumes the backend is at `Project3/backend` and this repository is at `Project3/frontend/jlpt-trainer-fe-vue`. [Backend setup](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md#run-locally).

   ```powershell
   cd ..\..\backend
   dotnet run --project src\JlptTrainer.Api --launch-profile https
   ```

2. In the frontend directory, install dependencies and start Vite.

   ```powershell
   npm ci
   npm run dev
   ```

Open `http://localhost:5173`. Vite proxies `/api` to `https://localhost:7017`, so the local Vue app can use the API with its existing CORS settings.

## Commands

- `npm run dev` starts the development server.
- `npm run typecheck` checks TypeScript and Vue single-file components.
- `npm test` runs the logic and HTTP client regression tests.
- `npm run lint` runs ESLint.
- `npm run api:types` rewrites `src/shared/api/schema.ts` from the running backend. Run it after the API changes, then `npm run typecheck` shows the code to update.
- `npm run test:e2e` runs the main flows in Microsoft Edge with a mocked API.
- `npm run build` checks types and writes the production build to `dist/`.
- `npm run preview` serves the production build locally.

## Source layout

```text
src/
  app/              App and router
  features/
    auth/            Auth API, session state, and account pages
    vocab/           Vocabulary API, types, and catalog page
    catalog/         Kanji and grammar browsing, shared Excel import
    review/          Review-card API and due-card page
    dashboard/       Study progress, review activity, and quiz scores
    mock-test/       Timed vocabulary, kanji and grammar quizzes, history, and answer review
  shared/
    api/             HTTP client and error handling
    types/           Shared types and backend enums
  styles/            Global CSS
```

New features can follow the same layout under `features/<name>`, with `api/`, `pages/`, and `types.ts` as needed.

## Review study cards

Sign in, add a vocabulary, kanji, or grammar item to your review queue with **Add to review**, then open **Practice**. Choose **Show answer** or press Space to flip the card. Rate it with the on-screen buttons or keys 1 through 4. Press Z or **Undo rating** to take back the latest rating. Each round shows up to 20 due cards, tracks your progress, and ends with a summary of saved ratings and any skipped cards. The server calculates the next review time.

The vocabulary page fetches catalog permissions from `GET /api/auth/me`. **Add vocabulary** and **Delete** are available to catalog managers. [Manage account permissions](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md#catalog-management).

Use **Select multiple** in the vocabulary, Kanji, or grammar catalog to select up to 20 items of one type across pages. Add the selection to your review queue to see how many items were added, already in your queue, or missing from the catalog. **Per page** sets how many items a page shows (5, 10, 15, or 20) in all three catalogs and **My flashcards**. The browser remembers the choice.

In **Practice**, choose a card type or JLPT level, then select **Load due cards** to start a filtered round. Both filters default to **All**.

Open **Practice → My flashcards** to find saved cards and check their next review times. Filter by card type, level or due status. **Remove card** removes a card from your queue and keeps its review history. If the server can send mail, pick an hour under **Email review reminders** to be reminded on days with due cards.

Vocabulary images appear after you reveal the answer. If an image fails to load, choose **Reload image** or continue grading. Catalog managers can upload or remove the image from the vocabulary editor.

Open **Video lessons** in the library to browse by JLPT level and play or seek through a lesson. Catalog managers can publish and unpublish MP4 lessons from this page. **Hide lesson** keeps a video or audio lesson away from learners until a manager selects **Show lesson**.

Open **Audio lessons** to listen with synchronized Japanese lyrics. Click a line to seek. Vocabulary appears when playback ends, and each word can be added to the review queue. Select **English lyrics** on a lesson to translate it line by line or from an `.lrc` file, which needs the catalog manager permission. Learners who read meanings in English see these lines under the Japanese.

Open **Kanji → Draw kanji** and write one character with a mouse or touch. Suggestions appear when you pause. Select one to open it in the catalog. The browser matches strokes against 658 templates from N5–N3 and the first N2 stage. [KanjiVG attribution](src/features/kanji-drawing/data/NOTICE.md)

Choose **Practice writing** on a kanji card. Start at the green dot and follow the highlighted stroke. The browser checks each stroke as you lift your pen. You can retry a stroke, go back one stroke, or start the character again.

In **Practice**, use **Write from memory** on a kanji flashcard to see the meaning and a blank canvas. **Show hint** reveals the stroke guide. The mode stays active for later kanji in the session until you close it. Flip the card to practice tracing or choose your review grade.

## Import study materials from Excel

Catalog managers can open **Import Excel** on the vocabulary, kanji, or grammar page. Download the template, fill its first worksheet, and select an `.xlsx` file up to 5 MB. Choose **Preview** to see how many rows are ready, how many are duplicates, and which Excel rows have errors. Choose **Confirm import** to save valid new rows and see the actual import count. Learners can browse all three catalogs and add items to their personal review queue.

## Change or reset a password

Choose **Change password** in the account menu. Enter your current password, your new password, and the confirmation. After saving, sign in with the new password. Existing sessions are rejected the next time they call a protected endpoint.

If you cannot sign in, choose **Forgot password?** on the sign-in page. The backend sends a link to the account email when Gmail SMTP is configured. [Gmail setup and migrations](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md#password-reset-with-gmail).

## API configuration

Open **Practice → Quizzes** to choose vocabulary, kanji or grammar and a JLPT level, take a 15-minute quiz, review missed or skipped questions, and download the result PDF. Apply the backend migrations to enable quizzes and the **Add to review** action for newly issued quizzes.

Open **Progress** in the header to see 84 days of review activity in Vietnam time, card mastery by type, and recent quiz scores. Run the backend's `AddReviewEvents` migration first.

The app always calls the API at `/api` on its own origin, so a deployment needs a reverse proxy for `/api`. Keep tokens and secrets out of Vite environment variables.

The session lives in an `HttpOnly` cookie that the app cannot read. localStorage only holds the account's name, email and ID under `jlpt_user`, and the ID goes out with each request as `X-Account-Id`. If a protected request returns `401`, the app clears the session and opens the sign-in page.

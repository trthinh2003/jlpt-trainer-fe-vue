# JLPT Trainer Frontend

**English** | [日本語](README.ja.md) | [Tiếng Việt](README.vi.md)

The JLPT Trainer learning interface, built with Vue 3, the Composition API, TypeScript, and Vite. The app uses the companion [ASP.NET Core backend](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md).

| Vocabulary catalog | A 60-second battle | Character wardrobe |
| :---: | :---: | :---: |
| [![Vocabulary catalog](docs/screenshots/vocabulary.jpg)](docs/screenshots/vocabulary.jpg) | [![A 60-second battle](docs/screenshots/battle.jpg)](docs/screenshots/battle.jpg) | [![Character wardrobe](docs/screenshots/wardrobe.jpg)](docs/screenshots/wardrobe.jpg) |
| **Monkey climb** | **Lantern festival** | **Word garden** |
| [![Monkey climb](docs/screenshots/climb.jpg)](docs/screenshots/climb.jpg) | [![Lantern festival](docs/screenshots/lanterns.jpg)](docs/screenshots/lanterns.jpg) | [![Word garden](docs/screenshots/garden.jpg)](docs/screenshots/garden.jpg) |
| **Yokai night stall** | **N5 path** | **N3 path** |
| [![Yokai night stall](docs/screenshots/yatai.jpg)](docs/screenshots/yatai.jpg) | [![N5 path](docs/screenshots/path-n5.jpg)](docs/screenshots/path-n5.jpg) | [![N3 path](docs/screenshots/path-n3.jpg)](docs/screenshots/path-n3.jpg) |

## Language settings

Use the globe on the sign-in screen or in the header to choose English or Vietnamese. The app starts with the first supported browser language and remembers your choice on this device. Under **Card meanings**, follow the interface, choose either language, or show both.

The bundled glossary covers selected N5 and N4 vocabulary, kanji and grammar. Unmatched definitions and examples keep their original text. A quiz keeps all its original choices if a translation is missing or ambiguous. Search and editing use the original catalog text.

When adding UI text, add its Vietnamese source and English translation to [en.json](src/shared/i18n/en.json) and call `tr` where the text is displayed. Keep the Japanese prompt, original meaning and English translation together in [glossary.json](src/shared/i18n/glossary.json). Run `npm test` and `npx playwright test e2e/language.spec.ts` to verify switching and scoring.

## N5, N4 and N3 paths

Open **Path** for N5 (`/n5`), N4 (`/n4`) or N3 (`/n3`). N5 has 52 lessons: the kana, seven stages that follow lessons 1–25 of Minna no Nihongo, and a mock test with JLPT-style questions. N4 has 44 lessons: eight stages that follow lessons 26–50, and a mock test. N3 has 59 lessons: nine stages that group the grammar by meaning, such as causes or suppositions, and a mock test. Each lesson has new words, kanji with a writing pad, grammar with examples, and about 10 to 20 exercises: choosing meanings, listening, filling in particles, ordering sentences and reading short texts. Together the paths cover every kanji and grammar point in the catalog and about 1,500 words. The example sentences are original.

Lessons can be taken in any order. A missed question can be retried and appears again at the end of the lesson. Progress is saved to your account, so another device opens at the same lesson. Without a connection you can keep going, and the browser sends your progress once it is back online. Cards join the review deck only when you add them, one by one or a whole lesson at once.

The list of lessons is in [outline.ts](src/features/path/outline.ts), the bilingual content in [content](src/features/path/content), and the interface text in [path.en.json](src/shared/i18n/path.en.json). Write the right answer of an exercise first. [questions.ts](src/features/path/questions.ts) mixes the options. `npm test` checks readings, translations and duplicate answers.

## Kotoba Battle

Sign in and open **Kotoba Battle** from the catalog. The screenshots above use sample data. Select an image to enlarge it.

- **Solo** — Open `/battle` and choose **Sample** for a local practice round, or pick N5, N4 or N3 to play from the catalog. Three correct answers in a row trigger a stronger hit. You can practice due cards and add missed words to review after the round.
- **Friends** — Open `/battle/friends` with two accounts. Share the six-character room code and both press **I’m ready**. Each player answers at their own pace.
- **Monkey climb and lantern festival** — `/battle/climb` moves Saru up one branch per right answer. In `/battle/lanterns` you run to the lantern with the right meaning.
- **Word garden** — Open `/battle/garden` to grow six flowers at your own pace. Due cards come first, a missed word returns after two others, and touching a flower shows its reading, meaning and example. The review schedule stays unchanged.
- **Yokai night stall** — In `/battle/yatai`, eight guests from Japanese folklore order aloud. Set out the right dishes in the right number. A guest who gets the wrong tray says in Japanese what to change, and the second mistake shows readings and a translation. Orders use N5, N4 or N3 grammar. Without a Japanese voice on the device, guests write their orders.
- **Result picture** — After a round, **Create result image** draws a picture with your character, score and remembered words. It is made in the browser and is ready to download or share.
- **Full screen** — The button in the top right corner enlarges the stage and hides the browser bars. It stays on while you move between games. iPhones keep the browser bars.
- **Customization** — Choose from twelve characters, try an outfit and preview an attack. Saru has four outfits of its own. Settings stay in this browser. Both players use the same scoring rules.

[Third-party notices](public/THIRD-PARTY-NOTICES.md) cover KanjiVG, fonts and SignalR. Deploy both `THIRD-PARTY-NOTICES.md` and `dependency-licenses.md` from `dist/`.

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

Sign in, add a vocabulary, kanji, or grammar item to your review queue with **Thêm vào bộ ôn** (Add to review), then open **Ôn tập** (Review). Choose **Hiện đáp án** (Show answer) or press Space to flip the card. Rate it with the on-screen buttons or keys 1 through 4. Press Z or **Hoàn tác lượt chấm** (Undo grade) to take back the latest rating. Each round shows up to 20 due cards, tracks your progress, and ends with a summary of saved ratings and any skipped cards. The server calculates the next review time.

The vocabulary page fetches catalog permissions from `GET /api/auth/me`. **Thêm từ** (Add vocabulary) and **Xóa** (Delete) are available to catalog managers. [Manage account permissions](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md#catalog-management).

Use **Chọn nhiều** (Select multiple) in the vocabulary, Kanji, or grammar catalog to select up to 20 items of one type across pages. Add the selection to your review queue to see how many items were added, already in your queue, or missing from the catalog. **Mỗi trang** (Per page) sets how many items a page shows (5, 10, 15, or 20) in all three catalogs and **Bộ ôn cá nhân** (My study cards). The browser remembers the choice.

In **Ôn tập** (Review), choose a card type or JLPT level, then select **Tải thẻ đến hạn** (Load due cards) to start a filtered round. Both filters default to **Tất cả** (All).

Open **Ôn tập → Bộ ôn cá nhân** (My study cards) to find saved cards and check their next review times. Filter by card type, level or due status. **Gỡ thẻ** (Remove card) removes a card from your queue and keeps its review history. If the server can send mail, pick an hour under **Nhắc ôn qua email** (Email reminder) to be reminded on days with due cards.

Vocabulary images appear after you reveal the answer. If an image fails to load, choose **Tải lại ảnh** (Reload image) or continue grading. Catalog managers can upload or remove the image from the vocabulary editor.

Open **Bài học video** (Video lessons) from the catalog navigation to browse by JLPT level and play or seek through a lesson. Catalog managers can publish and unpublish MP4 lessons from this page.

Open **Học qua audio** (Learn with audio) to listen with synchronized Japanese lyrics. Click a line to seek. Vocabulary appears when playback ends, and each word can be added to the review queue.

Open **Kanji → Vẽ Kanji** (Draw kanji) and write one character with a mouse or touch. Suggestions appear when you pause. Select one to open it in the catalog. The browser matches strokes against 640 N5–N3 templates. [KanjiVG attribution](src/features/kanji-drawing/data/NOTICE.md)

Choose **Luyện viết** (Writing practice) on a kanji card. Start at the green dot and follow the highlighted stroke. The browser checks each stroke as you lift your pen. You can retry a stroke, go back one stroke, or start the character again.

In **Ôn tập** (Review), use **Viết từ trí nhớ** (Write from memory) on a kanji flashcard to see the meaning and a blank canvas. **Hiện gợi ý** (Show hint) reveals the stroke guide. The mode stays active for later kanji in the session until you close it. Flip the card to practice tracing or choose your review grade.

## Import study materials from Excel

Catalog managers can open **Nhập Excel** (Import Excel) on the vocabulary, kanji, or grammar page. Download the template, fill its first worksheet, and select an `.xlsx` file up to 5 MB. Choose **Xem trước** (Preview) to see how many rows are ready, how many are duplicates, and which Excel rows have errors. Choose **Xác nhận nhập** (Confirm import) to save valid new rows and see the actual import count. Learners can browse all three catalogs and add items to their personal review queue.

## Change or reset a password

Choose **Đổi mật khẩu** (Change password) at the top of the vocabulary page. Enter your current password, your new password, and the confirmation. After saving, sign in with the new password. Existing sessions are rejected the next time they call a protected endpoint.

If you cannot sign in, choose **Quên mật khẩu?** (Forgot password?) on the sign-in page. The backend sends a link to the account email when Gmail SMTP is configured. [Gmail setup and migrations](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.md#password-reset-with-gmail).

## API configuration

Open **Bài luyện** (Quiz) to choose vocabulary, kanji or grammar and a JLPT level, take a 15-minute quiz, review missed or skipped questions, and download the result PDF. Apply the backend migrations to enable quizzes and the **Thêm vào bộ ôn** (Add to review) action for newly issued quizzes.

Open **Tiến độ** (Progress) from the vocabulary or review page to see 84 days of review activity in Vietnam time, card mastery by type, and recent quiz scores. Run the backend's `AddReviewEvents` migration first.

`VITE_API_BASE_URL` defaults to `/api`. For deployment, configure a reverse proxy for `/api` or set the variable to the API URL before building. See `.env.example` for the configuration format. Keep tokens and secrets out of Vite environment variables.

The app keeps the existing `jlpt_token` and `jlpt_user` keys in localStorage. If a protected request returns `401`, the app clears the session and opens the sign-in page.

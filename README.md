# Cardfile

A personal board of todo-like cards: add, edit, delete, star and search them. Every user sees only their own cards, an admin also has a page with the list of users. An assistant answers questions about how the site works.

**Stack:** Next.js (App Router, SSR), React with React Compiler, Redux Toolkit, Ant Design, CSS Modules, Nest.js, MongoDB, Gemini API, Vitest, Playwright.

## Browsers

| Browser                | Version      |
| ---------------------- | ------------ |
| Chrome, Edge           | 148 or newer |
| Firefox                | 159 or newer |
| Safari (macOS and iOS) | 26 or newer  |

Older versions are not supported: the site relies on view transitions and scroll-driven animations. Playwright tests run in Chromium, Firefox and WebKit.

## Run it for the first time

The steps are for macOS. On Windows and Linux only step 2 is different.

### 1. Install Node.js 24 or newer

Check what you have:

```bash
node -v
```

If it is older or missing, install [nvm](https://github.com/nvm-sh/nvm#installing-and-updating) and run:

```bash
nvm install 24
```

### 2. Install and start MongoDB

Install [Homebrew](https://brew.sh) if you do not have it, then run the commands one by one:

```bash
brew tap mongodb/brew
```

```bash
brew trust mongodb/brew
```

```bash
brew install mongodb-community
```

```bash
brew services start mongodb/brew/mongodb-community
```

`brew trust` is needed since Homebrew 7: it does not install packages from third-party repositories without your permission. Skip it if your version does not know this command.

Check that the database answers, the command prints `{ ok: 1 }`:

```bash
mongosh --quiet --eval 'db.runCommand({ ping: 1 })'
```

Other ways to get MongoDB:

- Windows and Linux: the [official installation guide](https://www.mongodb.com/docs/manual/administration/install-community/).
- Docker: `docker run -d --name cards-mongo -p 27017:27017 mongo`.
- A remote database, for example MongoDB Atlas: pass its address in `MONGO_URI`, see [Settings](#settings).

### 3. Download the project and install packages

```bash
git clone <repository-url>
```

```bash
cd nest-react-cards
```

```bash
npm install
```

### 4. Start

```bash
npm run dev
```

Wait for `Nest application successfully started` and open <http://localhost:3000>.

The first start creates two users with demo cards:

| Login   | Password     | Role  | Cards |
| ------- | ------------ | ----- | ----- |
| `user`  | `user12345`  | user  | 48    |
| `admin` | `admin12345` | admin | 24    |

You can also sign up with your own login, new accounts always get the `user` role.

### If something goes wrong

| Problem                                              | Solution                                                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `connect ECONNREFUSED 127.0.0.1:27017` in the log    | MongoDB is not running, repeat `brew services start` from step 2                         |
| `API is unavailable` in the browser                  | The API is still starting or has crashed, check the lines with `[api]` in the terminal   |
| `EADDRINUSE` in the log                              | Port 3000 or 4000 is taken, stop the other program                                       |
| You want to get the demo data back                   | `mongosh cards --eval 'db.dropDatabase()'` deletes everything, then restart the project  |

## Commands

| Command             | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `npm run dev`       | Starts the API and the site, restarts them on changes         |
| `npm run build`     | Builds both apps                                              |
| `npm start`         | Starts the built apps                                         |
| `npm test`          | Vitest: API tests with a real temporary MongoDB, UI tests     |
| `npm run e2e`       | Builds the apps and runs Playwright in three browsers         |
| `npm run lint`      | ESLint                                                        |
| `npm run typecheck` | TypeScript                                                    |

Every `git push` runs lint, typecheck and tests first and stops if something fails. GitHub Actions runs the same checks and e2e after the push.

Tests download their own MongoDB on the first run and never touch your database. Playwright needs browsers, install them once:

```bash
npx playwright install chromium firefox webkit
```

Stop `npm run dev` before `npm run e2e`: both write to `apps/api/dist`.

## Settings

Everything except the assistant works without any settings. They are environment variables, those of the API can also be written to `apps/api/.env`:

| Variable          | App | Default                           | Purpose                                             |
| ----------------- | --- | --------------------------------- | --------------------------------------------------- |
| `MONGO_URI`       | api | `mongodb://127.0.0.1:27017/cards` | Database address                                    |
| `PORT`            | api | `4000`                            | API port                                            |
| `JWT_SECRET`      | api | a development value               | Session signing key, required in production         |
| `AUTH_RATE_LIMIT` | api | `10`                              | Logins, sign-ups, questions per minute from one IP  |
| `GEMINI_API_KEY`  | api | -                                 | Key for the [assistant](#assistant)                 |
| `API_URL`         | web | `http://127.0.0.1:4000`           | API address for the Next.js server                  |

With `NODE_ENV=production` the API does not create demo users and sends the session cookie only over HTTPS. Put the site behind a reverse proxy that sets `X-Forwarded-For`, otherwise the attempts limit can be bypassed with a fake header. To make someone an admin, change the role in the database:

```bash
mongosh cards --eval 'db.users.updateOne({ login: "somebody" }, { $set: { role: "admin" } })'
```

## Assistant

The round button in the corner opens a chat that explains what the site is for, how to use it and what the `user` and `admin` roles can do. To turn it on, create a key in [Google AI Studio](https://aistudio.google.com/apikey), write it to `apps/api/.env` and restart the project:

```text
GEMINI_API_KEY=your-key
```

Git ignores this file. Without a key the rest of the site works as usual.

It is a small RAG (retrieval-augmented generation):

1. On the first question the API splits [`apps/api/docs/site.md`](apps/api/docs/site.md) into sections and gets a vector for each one from `gemini-embedding-2`. The vectors stay in memory until the API restarts.
2. The question becomes a vector too, and the API picks the 4 closest sections.
3. `gemini-3.5-flash-lite` answers using only these sections and the role of the user.

When the site changes, update `apps/api/docs/site.md`: the assistant knows nothing else. Every `## ` heading starts a new section.

Google receives the question, the role and the sections, but not the cards or the login. On the free tier it may use this data to improve its products. The assistant does not remember previous questions.

## Structure

```text
apps/api          Nest.js
  src/auth        login, registration, session cookie, access guard
  src/cards       cards: search, favorites, pagination
  src/users       users and their list for the admin
  src/assistant   answers questions about the site with Gemini
  docs/site.md    what the assistant knows about the site
  src/seed        demo users and cards
apps/web          Next.js
  src/app         pages: check the session and load data on the server
  src/components  UI, a folder with styles for every component
  src/store       Redux store and API requests (RTK Query)
  src/lib         server helpers, view transitions, filters in the address
e2e               Playwright tests
```

Pages in `src/app` are thin server components: they check the session, load the first data and pass it to the Redux store. Everything the user sees and clicks is in regular client components.

The browser talks only to Next.js: `apps/web/src/proxy.ts` forwards `/api` requests to Nest.js, so the session cookie stays on one domain and CORS is not needed.

## React Compiler

The site is built with [React Compiler](https://react.dev/learn/react-compiler). It memoizes components, values and callbacks during the build, so the code has no `useMemo`, `useCallback` or `memo`, and new code does not need them either. Other hooks, such as `useState` and `useEffect`, are used as usual.

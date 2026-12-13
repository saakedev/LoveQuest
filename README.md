# LoveQuest

A birthday present built as a browser game. A prologue opens the story, timed quests give the player something to do, and a submission viewer lets them look back through their entries.

Start at [the React app](src/App.tsx). Follow a round through [the prologue](src/components/ProloguePage.tsx), [quest screen](src/components/TimedQuestTab.tsx) and [submission viewer](src/components/QuestSubmissionViewer.tsx). Firebase handlers live in [functions](functions).

## Open the frontend

Run `npm ci` and `npm run dev` in the repository root. The Firebase web config is not committed: on Firebase Hosting the app reads it from `/__/firebase/init.json`; for local development copy `.env.example` to `.env.local` and fill in the `VITE_FIREBASE_*` values. To inspect a production bundle locally, run `npm run build`, then `npm run preview`. Cloud functions have their own package and configuration.

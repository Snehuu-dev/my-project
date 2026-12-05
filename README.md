# CodeVerse — Game-based coding adventure

CodeVerse is a React + TypeScript learning platform with a campaign curriculum, interactive lessons, a coding arena, practice runners, achievements and account-backed progress.

## Run locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and configure the environment variables you use (including `GEMINI_API_KEY` for mentor features).
4. Run `npm run dev`.

## Redesign notes

- The home screen is now an adventure-first hub: one clear primary action, player progress, next mission and six curriculum worlds.
- The hero scene uses layered CSS perspective/island effects for a lightweight 3D-inspired presentation without adding a heavy 3D engine dependency.
- The mission arena is the default Adventure view. Its live battlefield is tilted with perspective styling; guided command snippets can be inserted into the real code editor, so beginners can start with assisted commands and move into editing code directly.
- The existing curriculum, lesson routes, user progress, code execution services, mentor, practice tools and data model are retained.

## Important

The battlefield simulation is the existing tile-based game engine with a 3D-inspired visual treatment; it is not a full WebGL/Three.js 3D game. Guided commands are click-to-insert code snippets rather than a drag-and-drop block language.

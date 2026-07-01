<div align="center">

# Autocorrect Tool

An elegant full-stack writing assistant for polishing drafts, reviewing suggested edits, and keeping the final voice intact.

<p>
<img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0B1220" alt="React" />
<img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Express-4-111827?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
</p>

</div>

Autocorrect Tool pairs a refined React interface with an Express backend and Gemini-powered text analysis. It is designed to feel like a real product, not a scaffold: the editor stays focused, the API key remains server-side, and the response format is structured so corrections can be applied safely.

## At a Glance

| Area | Details |
| --- | --- |
| Core job | Review drafts for spelling, grammar, punctuation, tone, and concision |
| Writing modes | Standard, professional, casual, concise |
| Interaction style | Accept changes individually or apply them all at once |
| Fallback behavior | Returns a mock suggestion when `GEMINI_API_KEY` is missing |
| Frontend | React 19, Vite 6, Tailwind CSS v4 |
| Backend | Express + `@google/genai` |

## Why It Feels Polished

- The UI is centered on drafting, not on a generic dashboard.
- Suggestions are shown as discrete cards, which makes review feel deliberate.
- The backend returns structured JSON, so accepted edits update the text cleanly.
- The design keeps the private API key on the server only.

## Setup

1. Install dependencies.

   ```bash
   npm install
   ```

2. Add your Gemini key.

   Create a local `.env` file in the project root and add:

   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

3. Start the app.

   ```bash
   npm run dev
   ```

4. Open the app in your browser.

   The server runs on `http://localhost:3000`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts the Express server with Vite middleware for local development |
| `npm run build` | Builds the client and bundles the server for production |
| `npm run start` | Runs the production server from `dist/server.cjs` |
| `npm run lint` | Runs TypeScript type-checking with `tsc --noEmit` |
| `npm run clean` | Removes the build output |

## How It Works

1. You paste or type a draft in the editor.
2. The frontend sends the text and selected mode to `/api/autocorrect`.
3. The Express server forwards the request to Gemini with a strict response schema.
4. Gemini returns corrected text plus granular suggestions.
5. The UI renders each suggestion as an actionable card.
6. Accepting a suggestion updates the draft in place without touching unrelated text.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required for live Gemini corrections |
| `NODE_ENV` | Switches between development and production server behavior |

If `GEMINI_API_KEY` is not set, the app still returns a fallback response so you can verify the UI and request flow during setup.

## Project Structure

```text
.
├── index.html
├── server.ts
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── types.ts
│   └── components/
│       └── CorrectionCard.tsx
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Production Build

```bash
npm run build
npm run start
```

The build step generates the client bundle and a bundled Node server entry in `dist/`.

## Troubleshooting

- If corrections look generic, confirm `GEMINI_API_KEY` is set correctly.
- If TypeScript complains about React types, run `npm install` again.
- If port `3000` is already in use, stop the other process or change the server port in `server.ts`.

## Notes

- The API key stays on the backend and is never exposed to the browser.
- The app is best for short-to-medium drafts, quick rewrites, and focused proofing sessions.
- The fallback response is intentionally minimal and exists only to keep the UI testable during setup.
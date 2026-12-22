# SlopGuard AI

**Find the gaps in AI-generated code before you merge it.** SlopGuard AI reviews a snippet for problems such as invented APIs, leaked credentials, missing error handling, and unnecessary abstractions. Each finding includes a line hint, an explanation, and a suggested fix.

## Run locally

Use Node.js 24 or newer with npm. From the project root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The React sample is loaded and **Demo Mode** is on. No API key is needed.

## Try the demo in 60 seconds

1. Click **Run Slop Audit** or press **Ctrl+Enter** (**Cmd+Enter** on macOS).
2. Open **Audit Report** and filter by **High**. The React sample shows how a slow request can display the wrong customer.
3. Choose **Side-by-Side Diff** to compare the original component with the version that cancels stale requests.
4. Under **Refactored Code**, choose **Apply to Editor** and run the audit again. Lower Slop Scores are better.
5. Try the Node.js login route or Python invoice pipeline from the header. Use **Export Report (.md)** to download the findings and revised code.

## What the audit shows

- **Slop Score and Craft Grade** — The score runs from 0 (pure craft) to 100 (pure slop). Grades range from S to D.
- **Quality metrics** — Readability, security, maintainability, and idiomatic craft each score out of 100. Higher is better.
- **Actionable findings** — Filter by severity, review the suggested fixes, then copy or apply the revised code. The editor supports TypeScript, JavaScript, React, and Python.

## Choose an audit mode

| Mode | Setup | How it works |
| --- | --- | --- |
| Demo Mode | Leave the switch on. | The app sends code to its own `/api/audit` route. Matching samples use prepared reports. Other snippets use deterministic pattern checks and conservative edits. No OpenAI call is made. |
| Bring your own key (BYOK) | Paste an OpenAI API key beginning with `sk-` into the header. Demo Mode switches off automatically. | The server uses the supplied key to send the snippet to `gpt-4o-mini` through the OpenAI SDK. Usage may incur charges. |

The browser keeps the key in React state only. Reloading clears it. You can turn Demo Mode back on at any time. Demo requests omit the key.

For a private development setup, you can instead set `OPENAI_API_KEY` in `.env.local`, restart the server, and switch Demo Mode off. A key entered in the header takes precedence. Keep the environment file out of version control. On a public deployment, leave the server key unset unless you have added access controls and usage limits to the audit endpoint.

Remove secrets from snippets before submission. Review and test proposed changes before merging. A low demo score only means the pattern checks found few matches.

## Tech stack

- **Workspace** — Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Lucide React
- **Audit service** — Next.js Route Handler at `POST /api/audit`, the official OpenAI SDK, and local demo rules
- **Shared contracts and examples** — [Audit types](types/audit.ts) and [sample presets](lib/samples.ts)

## Production checks

```sh
npm run lint -- --max-warnings=0
npm run build
npm start
```

Lint runs separately. The production build checks TypeScript, prerenders the workspace, and bundles the audit route. Stop the development server first if it is using port 3000.

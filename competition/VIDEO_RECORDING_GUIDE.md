# Recording the demo

Run npm ci, npm run build and npm start with Node 24. Close personal tabs, notifications and password managers. Use a clean Chrome profile at 1440 × 900 with the key field empty. Capture the app window and voice only. Rehearse with DEMO_SCRIPT.md and leave time for clicks.

Prepare a ZIP containing math.ts with `export const sum=(x:number)=>x+1` and use.ts with `import {sum} from './math';sum(true)`. Keep the file picker off camera. For an unseen test ask the judge for new source, disclose what is rehearsed and avoid predicting results.

For the short silent reference capture, stop the server and run `$env:RECORD_DEMO=1; node scripts/browser-smoke.mjs` in PowerShell. It starts its own local server and records selected Chrome frames from scripted actions. It is a sequence of actual states with pauses, not continuous screen footage or a narrated submission. Review the private WebM before sharing. Record the full three-minute narration separately. Verify legibility and audio, remove identifying details and obtain permission before publishing.

# DEPLOYMENT GUIDE

Use a full Node installation with the lockfile. Run npm ci, npm run build, npm start. For bounded static jobs set SLOPGUARD_ISOLATE=1 and include tsx, scripts, lib and tsconfig.json. Use only controlled inputs for smoke tests. Confirm GET / and POST /api/audit with a static example. Monitor memory, latency and 429/503 counts without recording bodies. Drain traffic before shutdown. Restore a previous verified archive for rollback. No free-tier fit established.

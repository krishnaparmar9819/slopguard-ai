**SlopGuard AI external source benchmark**

Run began 2026-12-23T12:32:16.009Z and completed 2026-12-23T12:33:59.877Z. Local Git revision 4da36dee3f220f175c5ce166268a07d00f01b8df. The frozen analyzer includes pre-existing uncommitted changes from the previous fix-engine task. SHA-256 fingerprints identify the actual evaluated files. No analyzer was tuned during this evaluation.

| Measurement | Actual result |
|---|---:|
| Target repositories | 50 |
| Fetched / skipped | 50 / 0 |
| Recorded findings | 331 |
| Median scan time | 111.469 ms |
| P95 scan time | 998.851 ms |
| Strict accepted / proposed fixes | 0 / 0 (N/A) |
| Introduced findings | 0 |
| Frozen analyzer hashes unchanged | true |

Strict acceptance uses the existing PARTIALLY VERIFIED status with eligible-for-review decision and zero introduced findings. No candidate was proposed. The rate is undefined, and zero introduced findings provides no evidence about fix safety on this corpus. Static approval does not prove runtime behavior.

**Labeled source review**

12 targeted source checks across 9 files, balanced 6 defect/risk checks and 6 clean/context controls. Multiple checks in the same file are correlated. Not exhaustive file-level truth. Purposive internally reviewed subset, including visible security risks and clean controls. Not a random sample and not independent external adjudication. Retrospective source review after telemetry, without analyzer changes. Labels and matching predicates are explicit and auditable. Metrics require a finding that matches the reviewed defect or false-positive location. Unrelated warnings do not turn a missed vulnerability into a true positive. The four broad clean controls use positive-point findings as their prediction. Missing-context diagnostics are not used to assert real defects. The two contextual false positives test the specific disputed finding. These heterogeneous, deliberately selected review units limit comparisons to other benchmarks.

| TP | FP | TN | FN | Precision | Recall | F1 | False positive rate |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 1 | 5 | 2 | 80.00% | 66.67% | 72.73% | 16.67% |

| Check | Repository | Line | Outcome | Source review rationale |
|---|---|---:|---|---|
| D01 | digininja/DVWA | 45 | TP | Unescaped response field first_name is concatenated into an HTML attribute. Injection sink confirmed by source. Exploitability depends on server data control. |
| D02 | digininja/DVWA | 13 | TP | The request chain has success handlers and no rejection handler; network or decoding failure leaves an unhandled rejection. |
| D03 | digininja/DVWA | 36 | TP | Server response decoding in the XHR callback has no exception boundary. Malformed JSON interrupts the callback. |
| D04 | OWASP/NodeGoat | 72 | FN | Request query directly selects the redirect destination without allowlisting. This is the training application's explicit insecure redirect. |
| D05 | adeyosemanputra/pygoat | 58 | FN | The public POST XML route enables external general entities before parsing request data. This is explicit XXE training code. |
| D06 | adeyosemanputra/pygoat | 8 | TP | The application sets a predictable literal signing secret. Reviewed as insecure configuration in a deliberately vulnerable training app, not an exposed real credential. |
| C01 | nestjs/nest | 11 | FP | Res is used by @Res parameter decorators twice. An unused-import report is incorrect. Other integration-file behavior is outside this check. |
| C02 | appwrite/appwrite | 48 | TN | Storage write failure is deliberately tolerated after storedCache updates. notify still runs and the comment explains session-only fallback. Empty-catch warning is a contextual false positive. |
| C03 | mui/material-ui | 4 | TN | Read-only color data and a valid export have no identified local defect. Long documentation lines are not defects. |
| C04 | shadcn-ui/ui | 3 | TN | Animation data is constrained by satisfies and indexed from its known IDs. No demonstrated local defect. Missing motion types remain unverified context. |
| C05 | pallets/flask | 12 | TN | Reviewed annotation unions and TYPE_CHECKING imports. Broad typing is intentional for framework callbacks. No identified syntax or local control-flow defect; dependency/type correctness not proven. |
| C06 | encode/httpx | 31 | TN | Reviewed type definitions and abstract stream methods. NotImplementedError and unreachable yield intentionally make generator interfaces. No identified local defect; Python types remain unsupported. |

**Telemetry for all fetched files**

| Repository | File | Language | Lines | ms | Score | Grade | Findings | Rules | Strict fixes |
|---|---|---|---:|---:|---:|---|---:|---|---|
| expressjs/express | [lib/view.js](https://raw.githubusercontent.com/expressjs/express/43fca52d28a422c8be48fd489cbd4f2d6152bab6/lib/view.js) | javascript | 206 | 17336.605 | 100 | D | 32 | TS2307, TS2341, TS2683, TS2322, legacy-var | No proposal |
| fastify/fastify | [lib/plugin-override.js](https://raw.githubusercontent.com/fastify/fastify/683453c4734ec0e15e11de66d1ce659a232a9776/lib/plugin-override.js) | javascript | 92 | 629.496 | 0 | S | 7 | TS2307 | No proposal |
| nestjs/nest | [integration/nest-application/sse/src/late-headers.module.ts](https://raw.githubusercontent.com/nestjs/nest/4f555bf9f80a5ca229f84780bdea7d0196f8d514/integration/nest-application/sse/src/late-headers.module.ts) | typescript | 119 | 325.186 | 41 | B | 5 | TS6133, TS2307, TS1206 | No proposal |
| axios/axios | [lib/helpers/validator.js](https://raw.githubusercontent.com/axios/axios/c044b62edc4eca49a19928a12cd480d706054e9f/lib/helpers/validator.js) | javascript | 113 | 324.455 | 36 | B | 4 | TS2307, TS2349, deep-nesting | No proposal |
| lodash/lodash | [lib/fp/build-modules.js](https://raw.githubusercontent.com/lodash/lodash/2b5e6f7399a7b48005140b5d5c6bc6c0e62919a8/lib/fp/build-modules.js) | javascript | 151 | 326.288 | 24 | A | 7 | TS2307, TS8024 | No proposal |
| prisma/prisma | [packages/3-targets/sqlite/2-adapter/src/core/signature-read.ts](https://raw.githubusercontent.com/prisma/prisma/5984c34a6516a067d5a773030598b56bc9f74913/packages/3-targets/sqlite/2-adapter/src/core/signature-read.ts) | typescript | 87 | 111.469 | 0 | S | 7 | TS2307 | No proposal |
| trpc/trpc | [www/src/og/render.ts](https://raw.githubusercontent.com/trpc/trpc/cc244082da130563811707d8d3bd0bbfef1c99dd/www/src/og/render.ts) | typescript | 93 | 2971.836 | 0 | S | 10 | TS2307 | No proposal |
| colinhacks/zod | [packages/zod/src/compile.ts](https://raw.githubusercontent.com/colinhacks/zod/03e2223d5bdf5c0ff97d2eeb59ce9aa608d10c4a/packages/zod/src/compile.ts) | typescript | 57 | 60.897 | 45 | B | 15 | TS2307, explicit-any, long-line | No proposal |
| Automattic/mongoose | [lib/plugins/saveSubdocs.js](https://raw.githubusercontent.com/Automattic/mongoose/8ef78e1477364c63d749a8812cc2a8642a0c78aa/lib/plugins/saveSubdocs.js) | javascript | 110 | 282.936 | 100 | D | 15 | TS2307, TS2683 | No proposal |
| socketio/socket.io | [packages/engine.io-client/lib/transports/webtransport.ts](https://raw.githubusercontent.com/socketio/socket.io/14be6b2215da7c359cc3fd4cd7d5b8e0d1850f6f/packages/engine.io-client/lib/transports/webtransport.ts) | typescript | 112 | 384.604 | 100 | D | 20 | TS2307, TS2339, TS2551, explicit-any | No proposal |
| winstonjs/winston | [lib/winston/create-logger.js](https://raw.githubusercontent.com/winstonjs/winston/ff0b79de8562bb322c390fbc82fe71c11f373428/lib/winston/create-logger.js) | javascript | 105 | 249.555 | 60 | C | 9 | TS2307, TS2339 | No proposal |
| pinojs/pino | [lib/redaction.js](https://raw.githubusercontent.com/pinojs/pino/1cb7c3aeab6883cfa5b7ecdfc1cff6ecd590da40/lib/redaction.js) | javascript | 120 | 459.143 | 49 | B | 6 | TS2307, TS18047, unfinished-comment | No proposal |
| date-fns/date-fns | [pkgs/core/src/setQuarter/test.ts](https://raw.githubusercontent.com/date-fns/date-fns/a9739fb3e5384a810e90d7376446f6d84ecc5029/pkgs/core/src/setQuarter/test.ts) | typescript | 85 | 127.608 | 0 | S | 5 | TS2307 | No proposal |
| honojs/hono | [src/helper/handler/compose-handlers.ts](https://raw.githubusercontent.com/honojs/hono/602ee7762c7fe2e1152a64ab963fdd38f190c0a7/src/helper/handler/compose-handlers.ts) | typescript | 93 | 169.162 | 54 | C | 15 | TS2307, explicit-any | No proposal |
| strapi/strapi | [packages/core/content-manager/admin/src/pages/ListView/components/AutoCloneFailureModal.tsx](https://raw.githubusercontent.com/strapi/strapi/9992f680687aa0955b7d88ed8ec273077a56af3b/packages/core/content-manager/admin/src/pages/ListView/components/AutoCloneFailureModal.tsx) | react | 91 | 209.883 | 0 | S | 5 | TS2307 | No proposal |
| vercel/next.js | [packages/next/src/server/accept-header.ts](https://raw.githubusercontent.com/vercel/next.js/55373feb878d74901a7a7d3b9d8139c4c169dfe7/packages/next/src/server/accept-header.ts) | typescript | 138 | 365.144 | 34 | B | 6 | deep-nesting | No proposal |
| facebook/react | [packages/react-devtools-shared/src/Logger.js](https://raw.githubusercontent.com/facebook/react/0572957be4b113c763d7345f58ccfa79de80bc0e/packages/react-devtools-shared/src/Logger.js) | javascript | 124 | 12.159 | 0 | S | 1 | flow-unsupported | No proposal |
| shadcn-ui/ui | [apps/v4/lib/message-animations.ts](https://raw.githubusercontent.com/shadcn-ui/ui/b37b8de86abf8da35698ac8a0249118959330ed6/apps/v4/lib/message-animations.ts) | typescript | 138 | 207.205 | 0 | S | 1 | TS2307 | No proposal |
| TanStack/query | [packages/solid-query/src/index.ts](https://raw.githubusercontent.com/TanStack/query/40991b1632e48d50b43c0016fdf4253bd78bc62e/packages/solid-query/src/index.ts) | typescript | 88 | 48.931 | 0 | S | 25 | TS2307 | No proposal |
| pmndrs/zustand | [src/vanilla.ts](https://raw.githubusercontent.com/pmndrs/zustand/599b8d288c51ce2b395bbeb27f2f6f53bef2fbc9/src/vanilla.ts) | typescript | 101 | 595.513 | 17 | A | 2 | explicit-any, unfinished-comment | No proposal |
| react-hook-form/react-hook-form | [src/types/validator.ts](https://raw.githubusercontent.com/react-hook-form/react-hook-form/2b16801d2b95db116c070f032eb5763a8754361e/src/types/validator.ts) | typescript | 105 | 63.013 | 26 | A | 9 | TS2307, explicit-any | No proposal |
| calcom/cal.com | [packages/features/bookings/lib/handleNewBooking/getRequiresConfirmationFlags.ts](https://raw.githubusercontent.com/calcom/cal.com/ae027bb70e694e2d2c44569f398d6cbcee0389b1/packages/features/bookings/lib/handleNewBooking/getRequiresConfirmationFlags.ts) | typescript | 94 | 51.247 | 0 | S | 4 | TS2307 | No proposal |
| dubinc/dub | [packages/ui/src/card-list/card-list-card.tsx](https://raw.githubusercontent.com/dubinc/dub/d491d094ff6d0285916338ce9df27a21690df4e8/packages/ui/src/card-list/card-list-card.tsx) | react | 112 | 781.575 | 24 | A | 4 | TS2307, TS2339 | No proposal |
| excalidraw/excalidraw | [packages/element/src/arrows/helpers.ts](https://raw.githubusercontent.com/excalidraw/excalidraw/c2afe49b0c37eef1983e65fc6a4a15d873a1fd0c/packages/element/src/arrows/helpers.ts) | typescript | 86 | 152.474 | 36 | B | 6 | TS2307, TS2503, deep-nesting | No proposal |
| supabase/supabase | [packages/marketing/src/go/sections/codeThemes.ts](https://raw.githubusercontent.com/supabase/supabase/c5f63419799d9d182141d32efdf24fa89d75465b/packages/marketing/src/go/sections/codeThemes.ts) | typescript | 102 | 61.476 | 0 | S | 1 | TS2307 | No proposal |
| appwrite/appwrite | [apps/console/src/lib/timezones/display-time-zone.ts](https://raw.githubusercontent.com/appwrite/appwrite/bc9008ba5684cf22a1dbb4a9e7ac06586ce36098/apps/console/src/lib/timezones/display-time-zone.ts) | typescript | 108 | 418.49 | 0 | S | 1 | TS2307 | No proposal |
| medusajs/medusa | [packages/admin/dashboard/src/routes/orders/order-detail/components/active-order-claim-section/active-order-claim-section.tsx](https://raw.githubusercontent.com/medusajs/medusa/d8ffb71ee45c03bf5e1f8516ded6604f14891b2c/packages/admin/dashboard/src/routes/orders/order-detail/components/active-order-claim-section/active-order-claim-section.tsx) | react | 102 | 838.299 | 0 | S | 7 | TS2307 | No proposal |
| refinedev/refine | [packages/hasura/src/utils/generateUseListSubscription.ts](https://raw.githubusercontent.com/refinedev/refine/2352eb5b6539e2f39ad9aef652279ad1dcf2c467/packages/hasura/src/utils/generateUseListSubscription.ts) | typescript | 111 | 106.849 | 12 | S | 8 | TS2307, explicit-any | No proposal |
| chakra-ui/chakra-ui | [packages/react/src/components/input-group/input-group.tsx](https://raw.githubusercontent.com/chakra-ui/chakra-ui/da2c1080b6d69427045446517d6a9490983b7d91/packages/react/src/components/input-group/input-group.tsx) | react | 109 | 998.851 | 0 | S | 4 | TS2307 | No proposal |
| mui/material-ui | [packages/mui-material/src/colors/deepOrange.ts](https://raw.githubusercontent.com/mui/material-ui/d36d8b37d894ef8973c0ca3b87cc14e3e4e8644e/packages/mui-material/src/colors/deepOrange.ts) | typescript | 64 | 35.952 | 0 | S | 0 | None | No proposal |
| tiangolo/fastapi | [docs_src/websockets_/tutorial002.py](https://raw.githubusercontent.com/tiangolo/fastapi/7cc661ea2f63568045e62e654fb1f5dc7beabc71/docs_src/websockets_/tutorial002.py) | python | 93 | 28.328 | 0 | S | 0 | None | No proposal |
| pallets/flask | [src/flask/typing.py](https://raw.githubusercontent.com/pallets/flask/49943b5a94413a530761350f04e896f76e8d620e/src/flask/typing.py) | python | 88 | 33.03 | 0 | S | 0 | None | No proposal |
| django/django | [django/db/backends/mysql/client.py](https://raw.githubusercontent.com/django/django/bb4be85f88aa6535bcebf2cf2f7ea5661d8b45b5/django/db/backends/mysql/client.py) | python | 73 | 24.54 | 0 | S | 0 | None | No proposal |
| psf/requests | [src/requests/compat.py](https://raw.githubusercontent.com/psf/requests/76dfda3dbbe33933fa68700320ad889a3b97aa6a/src/requests/compat.py) | python | 116 | 18.556 | 0 | S | 0 | None | No proposal |
| encode/httpx | [httpx/_types.py](https://raw.githubusercontent.com/encode/httpx/e347fb5e93b91f7cf63a575f595f33db8d90fe20/httpx/_types.py) | python | 115 | 20.657 | 0 | S | 0 | None | No proposal |
| pydantic/pydantic | [pydantic/warnings.py](https://raw.githubusercontent.com/pydantic/pydantic/fb76d3a1accd9ecd7ba8782362b4844cec228d8c/pydantic/warnings.py) | python | 87 | 14.03 | 0 | S | 0 | None | No proposal |
| sqlalchemy/sqlalchemy | [lib/sqlalchemy/dialects/mysql/json.py](https://raw.githubusercontent.com/sqlalchemy/sqlalchemy/ee6b3f96209770b7f491e0d87604255829d666c9/lib/sqlalchemy/dialects/mysql/json.py) | python | 93 | 13.957 | 0 | S | 0 | None | No proposal |
| celery/celery | [t/unit/utils/test_objects.py](https://raw.githubusercontent.com/celery/celery/e24fb61da5c4f12feb76c4480422cbde993db64d/t/unit/utils/test_objects.py) | python | 109 | 19.382 | 0 | S | 0 | None | No proposal |
| scrapy/scrapy | [scrapy/extensions/spiderstate.py](https://raw.githubusercontent.com/scrapy/scrapy/5a327c210739f002b1ab422f1d1a4b332df826a3/scrapy/extensions/spiderstate.py) | python | 95 | 18.098 | 12 | S | 1 | unsafe-deserialization | No proposal |
| langchain-ai/langchain | [libs/langchain/langchain_classic/chains/qa_with_sources/vector_db.py](https://raw.githubusercontent.com/langchain-ai/langchain/eb1711ddbe53e70807fff52ec79f00dde14710c9/libs/langchain/langchain_classic/chains/qa_with_sources/vector_db.py) | python | 90 | 12.389 | 0 | S | 0 | None | No proposal |
| huggingface/transformers | [src/transformers/models/glm/configuration_glm.py](https://raw.githubusercontent.com/huggingface/transformers/fe275240f1d891e3411c1d688cfeb14dab5f3a6e/src/transformers/models/glm/configuration_glm.py) | python | 83 | 13.257 | 0 | S | 0 | None | No proposal |
| pytest-dev/pytest | [src/_pytest/stash.py](https://raw.githubusercontent.com/pytest-dev/pytest/f79d2749669abdb531bee8c696a430bdf42ddde8/src/_pytest/stash.py) | python | 117 | 11.273 | 0 | S | 0 | None | No proposal |
| yt-dlp/yt-dlp | [yt_dlp/extractor/telegraaf.py](https://raw.githubusercontent.com/yt-dlp/yt-dlp/525b8ebc637f3b8c85172755d6a606bd741b4080/yt_dlp/extractor/telegraaf.py) | python | 87 | 15.599 | 0 | S | 0 | None | No proposal |
| home-assistant/core | [homeassistant/components/homee/valve.py](https://raw.githubusercontent.com/home-assistant/core/f1816b1708aad8de68c48066aa4f7dc1eb2b7164/homeassistant/components/homee/valve.py) | python | 105 | 46.552 | 0 | S | 0 | None | No proposal |
| getsentry/sentry | [src/sentry/grouping/fingerprinting/rules.py](https://raw.githubusercontent.com/getsentry/sentry/50a5df6d55ec05170d87c938e76ae4962b79d09a/src/sentry/grouping/fingerprinting/rules.py) | python | 87 | 37.52 | 12 | S | 1 | deep-nesting | No proposal |
| juice-shop/juice-shop | [frontend/src/app/Services/configuration.service.ts](https://raw.githubusercontent.com/juice-shop/juice-shop/2ce4a9b3f6eabb27affe2cdb80cee71958142ac2/frontend/src/app/Services/configuration.service.ts) | typescript | 126 | 159.311 | 30 | A | 10 | TS2307, explicit-any | No proposal |
| OWASP/NodeGoat | [app/routes/index.js](https://raw.githubusercontent.com/OWASP/NodeGoat/c5cb68a7084e4ae7dcc60e6a98768720a81841e8/app/routes/index.js) | javascript | 86 | 233.197 | 5 | S | 10 | TS2307, TS6133 | No proposal |
| adeyosemanputra/pygoat | [dockerized_labs/xxe_lab/app.py](https://raw.githubusercontent.com/adeyosemanputra/pygoat/2aa4cc14f251e4a780e94e200aed6b36a5b15c21/dockerized_labs/xxe_lab/app.py) | python | 96 | 36.914 | 41 | B | 3 | literal-secret, deep-nesting, debug-print | No proposal |
| digininja/DVWA | [vulnerabilities/authbypass/authbypass.js](https://raw.githubusercontent.com/digininja/DVWA/5c41a21910ff71d9aabfa356193c2fb9af035661/vulnerabilities/authbypass/authbypass.js) | javascript | 54 | 289.652 | 100 | D | 25 | TS2531, TS2304, TS2339, dom-html, unhandled-fetch, unsafe-json, legacy-var | No proposal |
| WebGoat/WebGoat | [src/main/resources/lessons/pathtraversal/js/path_traversal.js](https://raw.githubusercontent.com/WebGoat/WebGoat/06a8609b3bc8c2a1fb302e9534fc5de5f14288e9/src/main/resources/lessons/pathtraversal/js/path_traversal.js) | javascript | 82 | 300.918 | 100 | D | 40 | TS18047, TS2339, TS2592, TS2531, legacy-var | No proposal |

**Most frequent rules**

| Rule | Findings |
|---|---:|
| TS2307 | 139 |
| legacy-var | 40 |
| explicit-any | 29 |
| TS2339 | 28 |
| TS2683 | 15 |
| TS2592 | 14 |
| deep-nesting | 10 |
| TS2531 | 10 |
| long-line | 8 |
| TS18047 | 8 |
| TS2304 | 6 |
| dom-html | 4 |

**Interpretation and limitations**

DVWA has source-supported catches for unescaped HTML insertion and unhandled network/JSON failures. NodeGoat's direct redirect and PyGoat's XXE and predictable signing configuration were missed. NestJS decorator imports and Appwrite's intentional session fallback yielded contextual false positives. These are static observations in educational repositories and reviewed controls, without exploit execution.

All 502 records are telemetry, not 502 proven bugs. TS2307 accounts for 139 unresolved import diagnostics. Local compiler versions and isolated-file configuration differ from upstream projects. Facebook React includes Flow syntax analyzed as JavaScript, producing unsupported-language noise. JS files using browser globals, jQuery, annotations, framework decorators and unavailable package declarations need their original project context. Python has no full type verification. Repository categories do not guarantee the selected file uses that framework or contains a vulnerability.

The deterministic selector admitted date-fns test.ts, Celery t/unit, FastAPI docs, NestJS integration, Lodash build tooling and Solid Query from the TanStack repository. Those samples were retained and disclosed. No all-production or language-balanced claim is made. The 12 review units are balanced by label, correlated and purposively selected after scanning, so these metrics cannot estimate overall real-world accuracy. Labels were internally authored, with no external human adjudication.

Timings include analysis and any verification work, exclude network retrieval and use one sequential first-observed run per file in one process. No repeated sampling, machine isolation, CPU/memory profiling or full-project verification was performed. P95 is nearest-rank. File line counts include comments, blanks and a trailing empty line.

**Reproduction and validation**

Run node scripts/run-external-benchmark.mjs from the project root with installed trusted dependencies and public GitHub access. It resolves current default HEAD, so a future acquisition is a new sample if upstream moved. The JSON stores immutable raw URLs, Git object IDs, blob IDs, source SHA-256, full findings and label rationales for auditing the original run. GitHub redirects are followed. Requests time out after 30 seconds, retry transient/rate errors up to twice with bounded delays, and record other failures as skips. API exhaustion is recorded rather than waiting indefinitely.

Imported repository code is never executed. No uploaded packages are installed. Temporary fetched source used for review is removed after report generation. Existing user changes are preserved. No Git push or deployment was performed.

Validation commands and outcomes will be added after the production checks complete.

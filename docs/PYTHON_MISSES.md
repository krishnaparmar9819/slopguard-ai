# Original Python misses

All 32 missed positive checks are retained. Index follows the zero-based JSON row. Slashes separate lines. Each snippet is considered separately. Unresolved bindings still count as misses under the original labels.

| Index | Expected rule | Source | Outcome | Cause and action |
|---:|---|---|---|---|
| 448 | unsafe-deserialization | `pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 450 | unsafe-deserialization | `def run(): /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 452 | unsafe-deserialization | `if ready: /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 454 | unsafe-deserialization | `class Job: /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 456 | unsafe-deserialization | `for job in queue: /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 458 | unsafe-deserialization | `async def task(): /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 460 | unsafe-deserialization | `try: /   pickle.loads(raw) / finally: cleanup()` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 462 | unsafe-deserialization | `with guard: /   pickle.loads(raw)` | FN to FN | pickle has no visible import. Supply its binding to establish the loader identity. |
| 464 | shell-command | `os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 466 | shell-command | `def run(): /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 468 | shell-command | `if ready: /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 470 | shell-command | `class Job: /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 472 | shell-command | `for job in queue: /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 474 | shell-command | `async def task(): /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 476 | shell-command | `try: /   os.system(cmd) / finally: cleanup()` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 478 | shell-command | `with guard: /   os.system(cmd)` | FN to FN | os has no visible import. Confirm the module before attributing shell execution. |
| 480 | tls-disabled | `requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 482 | tls-disabled | `def run(): /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 484 | tls-disabled | `if ready: /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 486 | tls-disabled | `class Job: /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 488 | tls-disabled | `for job in queue: /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 490 | tls-disabled | `async def task(): /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 492 | tls-disabled | `try: /   requests.get(url, verify=False) / finally: cleanup()` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 494 | tls-disabled | `with guard: /   requests.get(url, verify=False)` | FN to FN | requests has no visible import. The method and keyword alone cannot establish the HTTP client. |
| 496 | python-api | `'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 498 | python-api | `def run(): /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 500 | python-api | `if ready: /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 502 | python-api | `class Job: /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 504 | python-api | `for job in queue: /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 506 | python-api | `async def task(): /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 508 | python-api | `try: /   'word'.toUpperCase() / finally: cleanup()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |
| 510 | python-api | `with guard: /   'word'.toUpperCase()` | FN to TP | The literal establishes str. The previous checker lacked a string method model. Use upper(). |

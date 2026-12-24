# SECURITY REVIEW

Static review sends source to the server. Only the explicit AI path uses a client key. Body reads stop after ten seconds. Static-only content checks, the shared quota, two active requests, bounded ZIP decompression and CRC checks remain. Production npm audit reported 0 known advisories. Worker IPC receives audit inputs and no API key. No uploaded program is run. Review service authentication and distributed quotas before exposure. The AI retry preflight and default synchronous path still lack hard CPU deadlines.

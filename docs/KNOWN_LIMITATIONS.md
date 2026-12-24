# Known limitations

- The 1,991-case external holdout measures syntax verdicts on parser fixtures. Type accuracy, security finding accuracy, React behavior and fix correctness are outside its scope. The CPython configuration comparison reuses the holdout. Four structural overlaps were quarantined before the first score.
- Both runs produced 1,978 verdicts. Eleven Astro fixtures and one MDX fixture were unsupported, and one JavaScript case raised an analyzer error.
- CPython syntax follows the configured interpreter version. The comparison used 3.14.8. The Render image installs distribution CPython and records the actual version at runtime. Python type verification remains limited.
- Static verification never executes uploaded source. The default verifier accepted 1 of the original 22 proposals, with zero introduced findings in that cohort.
- Admission defaults to 128 files and 240,000 source bytes. The 256-file configuration was tested within that byte budget. Hosted capacity and the public deployment remain unverified.
- The compatible ESLint 9.39.5 pin resolves the peer dependency conflict. npm marks this release unsupported.

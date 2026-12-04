# Gotchas

<!-- Write-trigger: time was lost to something non-obvious.
     Removal: when it's fixed, DELETE the line. This file should shrink as often as it grows.
     If it gets long, that's a signal about the codebase, not the docs. -->

- The local folder is `Web Perso` (with a space) but the repo is `juluzu`. Quote the path in shell commands.
- The repo is public: anything committed is visible at once, and stays in history even after a revert.
- Astro 7 needs Node 22.23.4+. On this Mac the right Node is Homebrew's (`/opt/homebrew/bin/node`); an older 22.20.0 still sits in `/usr/local/bin`.
- A fixed `z-index: -1` WebGL canvas is hidden if `body` has a background. Put the page background on `html` only.

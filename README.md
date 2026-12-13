# Ambient Studio

A daily **Bitwig Studio** ambient music practice companion, 28-day curriculum, plugin constraint generator, and 5-stage track pipeline—inspired by S1gns Of L1fe's *Ambient Music Production for Beginners*.

## Features
- **Today's Guided Session**: Step-by-step Bitwig Studio exercise, dynamic plugin constraint card (combining your installed VST3/CLAP/VST2 plugins + Bitwig native devices), persistent session timer, track linker, and reflection notes.
- **28-Day Ambient Path**: 4 progressive weeks covering Sound Design Foundations, Layering & Granular Space, Arrangement & Escaping the Loop Trap, and Mixing & Finishing.
- **Track Pipeline**: 5-stage board (`Sketch` → `Layering` → `Arrangement` → `Mix` → `Finished`) with Next Action notes and linked session history.
- **Plugin Rack**: Scan local plugin folders right from Chrome/Edge (`Pick Plugin Folder`), bulk-import plugin names, or add/tag plugins manually.
- **Offline-First PWA**: Installable as a standalone desktop/mobile app from GitHub Pages with full offline caching and JSON backup/restore.

## Deploy to GitHub Pages
1. Create a new repository on GitHub (e.g., `ambient-studio`).
2. Push this repository to `main`:
   ```powershell
   git remote add origin https://github.com/wawelk/ambient-studio.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages**:
   - **Source**: Deploy from a branch
   - **Branch**: `main`
   - **Folder**: `/docs`
   - Click **Save**.
4. Visit `https://wawelk.github.io/ambient-studio/` and click **Install App** in Chrome or Edge.

## Optional Local Python Mode
If you prefer automatic Windows folder scanning (`C:\Program Files\Common Files\VST3`, etc.) with local SQLite storage, run `start.bat` (or `py server.py --open`) on Windows.

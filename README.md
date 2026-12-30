# Museum Heist • Case files 0214
Extract the entire ZIP. Open index.html or launch the folder in VS Code Live Server. For reliable storage, run python3 -m http.server 8000 inside the extracted MuseumHeist folder and open http://localhost:8000/ in the same browser each time. File URL storage depends on the browser. No build or network is required for the game.

Choose a name, case and difficulty. Leave the seed blank for a fresh draw. Both cases are available immediately. A timed case includes reading time and time away from the tab. One investigation is saved per origin. New case replaces it after confirmation. No account, analytics or leaderboard. Use a nickname on shared computers.

Search both rooms. The object list offers the same interactions as the illustration. Open records from the journal. The third puzzle hint reveals the solution. Return with the key to open the hidden compartment. Use the five digits in journal order, the seal register and archive index at the vault.

## Development
Run node --test tests/*.test.js from this directory with Node 22 or newer. See docs for test scope. Optional browser QA uses Python Playwright with its Chromium installed and runs via python tests/browser.py. It serves the parent directory on loopback for the test duration, so use an isolated parent folder. The shipped game uses only native browser APIs.

The root index and relative assets are intended for a GitHub Pages project subdirectory. No deployment has been made. Keep legacy/ private when staging a release if you don't want the old site accessible. It contains the original files including the old workflow and external Seurat image reference. The playable edition has original inline vector illustrations drawn in JS and synthesized sound. No external artwork or font licensing is required.

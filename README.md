# sarahdev
Eventual new home for my website

## Neighborhood prototype

The current playable Three.js scene lives in `dist/`. It includes the raccoon, hidden snacks, a house interior, Miso’s scratch-and-love encounter, camera controls, saved progress, and shareable completion times.

### Run locally

No dependency installation is required. With Node.js and Python 3 installed:

```sh
node scripts/fingerprint.mjs
python3 -m http.server 4181 --directory dist
```

Open http://localhost:4181. Arrow keys move, Space jumps, and E interacts. Drag to orbit, Shift-drag to pan, and scroll to zoom. Help contains the remaining controls; Pause is at the bottom left.

### Edit and check

Edit the readable source modules in `dist/`, especially `scene-v2.js`, and `style.css`. The fingerprint script generates the hashed assets referenced by `index.html`; rerun it after editing.

```sh
node --test tests/*.test.mjs
node scripts/fingerprint.mjs
```

Serve `dist/` with any static host. Three.js is vendored in `dist/vendor/`. `.openai/hosting.json` retains the existing Sites project configuration. The current live site is https://midnight-mischief.silverscout16.chatgpt.site/.

### Traffic collisions

Getting hit triggers a short halo-ghost animation before respawning in the alley. All current snacks, adventure checks, and Miso friendship are cleared immediately (including saved progress). A new run timer starts after respawn; previous personal-best times remain saved. Reduced-motion preferences shorten the ghost’s travel and disable its spin.

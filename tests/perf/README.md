# Renderer performance checks

Run from the project root with the Playwright dependency installed and a Chromium build available. Set `CHROME_BIN` to a Chrome or Edge executable if Chrome is not the default. All probes run in disposable browser contexts with geolocation disabled and blank auth config. Nothing here is loaded by the production site.

Use two clean builds with the same assets and settings. Set `BASE` to the old build and `ROOT` to the build under test (default `dist`). The directories can also point to two `site` source trees for local renderer comparisons. Do not mix source and builds. The default server binds to loopback. Set `SKILLGRID_STATIC=1` for the isolated Playwright fixture when browser loopback is blocked. In either case these are local load times. The timing tests block service workers. Run `npm run test:browser` separately for offline coverage.

## Full comparison

Example for PowerShell, using new output paths for each run. The runner appends a record after each completed trial. The comparison rejects duplicate or unmatched rows.

```powershell
$env:BASE = '../previous/dist'
$env:ROOT = $env:BASE
$env:LABEL = 'baseline'
$env:LOG = 'before.jsonl'
npm run perf:run
$env:ROOT = 'dist'
$env:LABEL = 'candidate'
$env:LOG = 'after.jsonl'
npm run perf:run
npm run perf:compare -- before.jsonl after.jsonl comparison.json
$env:LOG = 'components.json'
npm run perf:components
npm run perf:worker
npm run perf:handoff
npm run perf:parity
$env:LOG = 'soak.jsonl'
npm run perf:soak
```

- `perf:run` exercises track changes, instruments, switch reversals, both horizons, nighttime, light reversals, precipitation, a bridge approach, touch drags and two-finger zoom reversals, lab navigation, and freeze/resume. `TRIALS=3`, `DPRS=1,2,3` and a single lane are the defaults. Use `PROFILES=entry,budget` to limit profiles. Keep `LANES`, CPU load, browser and raster settings identical across both measurements. Concurrent lanes introduce contention. Prefer serial trials for absolute frame rates.
- `perf:compare` pools raw frame intervals and averages per-trial counters. It reports each profile, each profile/DPR and each scenario. A profile or overall deterioration above `REGRESSION_PERCENT` (default 10) in average FPS, P95, P99, load, switch, script duration, heap or estimated peak textures exits nonzero. Inspect the individual samples, repeat isolated profiles to distinguish variance, and review smaller changes too. `PARTIAL=1` permits omitted groups for focused runs. Each included group needs at least three trials.
- `perf:components` alternates order across three pairs on the budget profile at DPR 2. It measures warm cloud and space generation, and 80 frames of representative night effects in isolation. The forced pixel read to flush is outside submission time. GC tracing runs here by default. Use `TRACE=1` to include tracing during both full runs if desired. Avoid concurrent tracing in a shared browser.
- `perf:worker` checks single-worker handoff, stale bitmap disposal, previous-sky retention, the DPR cap, unsupported and failed workers, gradient reuse, eviction and clearing.
- `perf:parity` compares lossless RGBA digests, sizes and selected layout metrics on a deterministic clock in software rendering. Use a browser without per-page canvas noise. The default is DPR 2, all tiers in both lighting modes, plus clear, rain, snow and mist on each entry tier. `SAMPLE=cloud,game` runs just those clear entry tiers. `NO_WORKER=1` compares the two fallback paths. `PARITY` selects the JSON file. This checks canvas sources and geometry, not GPU presentation or every animation frame.
- `perf:soak` runs for at least `DURATION=600` real seconds per trial and finishes the current lap. It replays the stress cycle, holds storms on the two elevated worlds and a coast, completes a bridge crossing and visits props. The default is `PROFILE=low` and `DPR=2`. It compares early and late post-GC medians at the same warmed waypoint. Increases above 5 MiB heap or 16 MiB sampled textures fail the run. Set `LANES=6` for three simultaneous pairs in independent contexts if the host has sufficient headroom. Omit `BASE` for candidate-only sampling.

| Profile | CSS pixels | CPU slowdown | RAM hint | Core hint |
| --- | --- | --- | --- | --- |
| entry | 320 × 740 | 6× | 2 GB | 2 |
| budget | 360 × 800 | 6× | 2 GB | 2 |
| low | 390 × 844 | 4× | 3 GB | 4 |
| mid | 412 × 915 | 2× | 4 GB | 4 |
| desktop | 1366 × 768 | native | default | default |

## Interpreting results

- RAM and core hints exercise cache branches. CDP CPU slowdown does not reproduce an Android GPU, a hard RAM ceiling, thermal behavior or necessarily worker slowdown. Run on physical devices before making device-level claims.
- Frame intervals come from requestAnimationFrame within each scenario. Frozen time and gaps at scenario boundaries are excluded. Mean FPS is total intervals divided by their duration. Median FPS is 1000 divided by median interval in ms. Counts use strict thresholds of 16.67, 33.33 and 50 ms. Timestamp rounding around refresh boundaries matters. A stress cycle deliberately combines blocking DOM rebuilds with animated scenes. Use `npm run test:frames` alone on a quiet display for sustained camera rates.
- Load ends at the boot-ready signal. Switch timing distinguishes synchronous click handling, the active terrain becoming available and the next frame after the full horizon is present. The sequence starts by reselecting Cybersecurity. Per-track data is preserved.
- Script, style, layout, heap and task measurements are Chromium renderer counters. Long tasks are observer entries of at least 50 ms. Trace summaries merge overlapping V8 GC events and may include other renderer activity. Missing traces are null. The soak alone forces GC at checkpoints.
- Texture estimates sample observed canvas and transferred bitmap dimensions at four bytes per pixel via weak references. They exclude compositor buffers, transient worker canvases and driver overhead. Uncollected canvases can raise the estimate. These numbers are not measured GPU memory. Canvas allocations count first observed contexts, and gradient reuse counts repeated fill-style assignments with an existing gradient object.

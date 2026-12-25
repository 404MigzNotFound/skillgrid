<div align="center">
  <img src="site/mark.svg" width="72" alt="Skillgrid">
  <h1>Skillgrid 4.0</h1>
  <p>A browser-based learning game where each island teaches a skill through hands-on experiments.</p>
  <p>
    <a href="https://404migznotfound.github.io/skillgrid/"><img src="https://img.shields.io/badge/Live-Demo-157860?style=flat-square" alt="Live Demo"></a>
    <a href="#explore-skillgrid"><img src="https://img.shields.io/badge/8-Tracks-276486?style=flat-square" alt="8 Tracks"></a>
    <a href="https://404migznotfound.github.io/skillgrid/#/cyber/labs"><img src="https://img.shields.io/badge/340-Labs-B64D27?style=flat-square" alt="340 Labs"></a>
    <img src="https://img.shields.io/badge/Zero--Backend-Static%20SPA-635B92?style=flat-square" alt="Zero-Backend Static SPA">
    <a href="https://github.com/404MigzNotFound/skillgrid/actions"><img src="https://img.shields.io/badge/GitHub-Pages-24292F?style=flat-square&amp;logo=github" alt="GitHub Pages"></a>
  </p>
  <p><a href="https://404migznotfound.github.io/skillgrid/"><img src="https://img.shields.io/badge/Launch%20Live%20App%20%E2%86%97-B54520?style=for-the-badge" alt="Launch Live App"></a></p>
</div>

![Skillgrid Hero](docs/media/hero-island.png)

<div align="center">

![Skillgrid Demo](docs/media/demo-walkthrough.gif)

</div>

## Explore Skillgrid

Pick a landmark to open a lesson. Each track spans four islands, from beginner to mastery. Across 114 modules, you can run 340 guided labs, solve 32 scenarios and finish eight capstones.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Practice labs</h3>
      <a href="https://404migznotfound.github.io/skillgrid/#/cyber/labs"><img src="docs/media/labs-sandbox.png" width="100%" alt="Security Goals sandbox with the integrity control switched off and an unauthorized record change"></a>
      <p>Switch off integrity protection and watch a record change without permission. Restore the control, then try a different incident in a timed challenge.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Choose a track</h3>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/cyber">Cybersecurity</a> · Test an access policy.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/net">Networking</a> · Follow a packet through the OSI layers.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/trade">Trading</a> · Replay a limit order.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/ai">Artificial Intelligence</a> · Adjust model weights.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/music">Music</a> · Play a chord by ear.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/software">Software Engineering &amp; System Design</a> · Compare routing policies.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/game">Game Dev &amp; Physics</a> · Tune a jump.</p>
      <p><a href="https://404migznotfound.github.io/skillgrid/#/cloud">Cloud &amp; DevOps</a> · Repair a deployment pipeline.</p>
      <p>Certification-aligned lessons carry exam tags. Study badges track course progress.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Music studio</h3>
      <a href="https://404migznotfound.github.io/skillgrid/#/music"><img src="docs/media/music-studio.png" width="100%" alt="Music island with G4 highlighted on the playable keyboard and the grand staff"></a>
      <p>Play a note and see it on the grand staff. Web Audio powers the piano, guitar, ukulele and drums. Switch to rhythm practice to build a bar one beat at a time.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Vault and cross-device progress</h3>
      <a href="https://404migznotfound.github.io/skillgrid/#/cyber/badges"><img src="docs/media/vault-islands.png" width="100%" alt="Trophy vault showing unlocked medals and track progress in a sample profile"></a>
      <p>Inspect trophies, customize an island and pick up on another device. Import a private Save Code without an account, or sign in for optional Supabase sync.</p>
    </td>
  </tr>
</table>

### Inside the engine

- **The HiDPI Canvas engine** draws 32 isometric islands with animated weather, day and night lighting, and a character who walks behind scenery. Workers prepare terrain and skies while cached layers and regional redraws help target 60 FPS.
- **Offline PWA support** keeps the map, lessons and instruments available after the first successful load. The static app runs on GitHub Pages without a backend. Guest progress stays in the browser until you export or sync it.

<details>
<summary>Developer & Local Setup</summary>

[Run locally](#run-locally) · [Build and test](#build-and-test) · [Architecture](#architecture) · [Curriculum](#curriculum) · [Save and sync](#save-and-sync) · [Deployment](#deployment)

### Run locally

Use Node.js 22 or 24. The source preview and unit tests run without packages. For a local preview with sign-in, use the production build below and configure an allowed local redirect in a development project.

```powershell
git clone https://github.com/404MigzNotFound/skillgrid.git
Set-Location skillgrid
npm.cmd test
npm.cmd start
```

Open [the source preview](http://127.0.0.1:4173/). Stop it with Ctrl+C before running the browser tests. The JSON loader uses HTTP, so opening the HTML file directly will not work.

### Build and test

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run install:sdk
npm.cmd run build
npm.cmd run test:browser
node serve.js --dist
```

The browser suite uses Google Chrome by default. Set `CHROME_BIN` to select a local Chromium executable. Open [the production preview](http://127.0.0.1:4173/) after starting the last command. Stop the server with Ctrl+C before benchmarking.

#### Rendering and performance checks

```powershell
npm.cmd run test:frames
npm.cmd run perf:worker
npm.cmd run perf:retention
```

Run the frame test on an idle machine. It samples 120 frame intervals for each resting map, repeated camera zoom and visible sandbox across all eight disciplines. The two viewports are 1280 × 800 at 1× and a touch-emulated 390 × 844 at 2×. The report gives mean animation frame rate, 95th percentile frame time in milliseconds and the count of intervals longer than 25 ms. Refresh rate, system load and hardware affect these results. Check physical phones separately when profiling a device-specific problem.

The retention test checks whether retired maps can be collected after track changes, tier changes, touch gestures and trips to the list and Labs views. Forced garbage collection runs in the test browser only.

#### Optional cloud sync

See the [Supabase setup guide](SUPABASE.md), [database schema and policies](supabase/user_progress.sql) and [public client settings](site/config.js). Only the public project URL and publishable key belong in the client.

### Architecture

The static app uses browser ES modules, Canvas, SVG and Web Audio. Production bundles Bricolage Grotesque, Figtree, Inter and JetBrains Mono locally. All diagrams and briefing clips use relative paths. The preview uses system fonts. Guest mode needs no API keys or account.

<details>
<summary>Repository file tree</summary>

```text
.github/workflows/deploy.yml    Build, test and publish on main
.gitignore
README.md
package.json                    Scripts and build-only dependencies
build.js                        Copy static assets, fonts and licenses
serve.js                        Loopback preview server
utilities.css                   Production font face
site/
  index.html                    SPA entry, no routing rewrites needed
  mark.svg                      Brand and favicon
  data/roadmap.json             Paths, nodes, prerequisites and quizzes
  app.js                        Views, dialogs, challenge and quiz gates
  storage.js                    Reset epochs and per-lesson completion records
  progress.js                   Portable codes, validation and merge rules
  profile.js                    Account status, auth controls and backup UI
  cloud.js                      Session management and revision-checked writes
  config.js                     Public Supabase URL and publishable key
  course.js                     Module grouping and grid positions
  syllabus.js                   Branch prerequisites and legacy IDs
  experiments.js                Scenario selection and assessment
  bench.js                      Interactive exercise controls and plots
  expressions.js                Bounded expression and query evaluation
  *-course.js                   Authored lesson models and music targets
  workshop-cases.js             Independent transfer checks for 72 workshops
  assessment.js                 Alternating assessment cases
  core.js                       Progress, subnet, trading and AI math
  art.js                        Stroke icons
  game.js                       HUD, rank, milestone logic, Web Audio and celebrations
  world.js                      Animation clock, cached ocean texture, wakes and tilt
  world.css                     Map, stage, arcade and vault surfaces
  map.js                        Island routes, mini-map, camera and input
  arcade.js                     Illustrated lab index, timer and local records
  music-course.js               Music modules added when loading the base roadmap
  expansion.js                  Three additional static course definitions
  engineering.js, physics.js,
  operations.js                 Workshop lessons, targets and diagnostic questions
  lab-model.js                  State transitions, calculations and objective evaluation
  workshops.js, workshop-task.js Workshop UI and graded practice
  explorers.js, musicianship.js Subject-specific interactive figures
  island-art.js, bench.css      Map landmarks, moving props and shared sandbox styles
  music.js, studio.js           Instrument controller, grand staff and practice controls
  scenery.js, motion.css        Interactive landmark details, motion and lab styles
  avatars.js                    Portrait gallery and profile selection rules
  vault.js                      Study badges, collectible medals and inspection
  live.js                       Packet effects, encapsulation and order replay
  figures.js                    Ungraded interactive lesson previews
  stack.js                      Projected CIA and OSI layers
  islands/                      Rendered terrain, sailboat and lab miniatures
  briefings/                    Lesson videos, loaded on request
  lessons.css                   Dialogs, labs and account controls
  widgets.js                    Shared controls, flows and lab events
  exercises.js                  Scenario, classification and sequencing controllers
  simulators.js                 Interactive calculations and live charts
  security.js                   Original cybersecurity labs
  network.js                    Original networking labs
  trading.js                    Original trading labs and candle chart
  ai.js                         Original AI labs
  style.css                     Components and responsive styles
  tailwind.css                  Source-preview utilities
tools/briefings.js              Optional offline video renderer
tools/islands.py                Optional Blender 4.3 scene generator
sdk/package.json                Pinned SDK and bundler for production
supabase/user_progress.sql      Original table and owner policies
supabase/living_world.sql       Additive v4 tables with separate revision checks
site/journey.js                 Journal, placement and review scheduling
site/garden.js                  Study, daily and customization panels
site/cases.js                   Scenario models and evaluation
site/portfolio.js               Local report and certificate exports
SUPABASE.md                     Setup and troubleshooting
tests/
  sync.test.js                  Merge, offline, storage and code tests
  rls.sql                       Disposable PostgreSQL policy checks for CI
  mock-client.js                Isolated auth and sync fixture for Chrome
  core.test.js                  Logic, migration and lab regression tests
  journey.test.js               Progress, mission and merge tests
  living-browser.js             Browser journeys, fog and responsive checks
  capture.js                    Before and after fixtures for visual comparison
  browser.js                    Chrome end-to-end checks
  frames.js                     Desktop and emulated touch frame measurements
  scenarios.js                  Sample actions for every challenge
  perf/                         Rendering, worker, parity and retention benchmarks
docs/media/                     README screenshots and animated walkthrough
```

</details>

#### Edit a module

1. In [the roadmap](site/data/roadmap.json), each path has module nodes. Each node has a tier, topic, certification tags and an ordered lessons array.
2. Keep lesson IDs and XP stable. Preserve prior orders for migration and use the tier and branch prerequisites in `site/syllabus.js`. The course loader flattens lessons for progression.
3. Give each lesson three diagram labels, two short teaching points, a worked example, a practice task, two quizzes with distractor hints and two transfer cases.
4. Implement the controller or use a drill in exercises.js. Update the test solution and run both suites. The Chrome suite plays every lab with a fresh local profile.

#### Rendering the scenery

The WebP assets in `site/islands/` ship with the app. To change a scene, edit the Blender script and run the appropriate command from the repository root.

```powershell
blender -b -t 6 -P tools/islands.py -- cyber 1760 48 0
blender -b -t 6 -P tools/islands.py -- objects 320 28
blender -b -t 6 -P tools/islands.py -- sail 320 48
```

The first command renders terrain. Its last four arguments select the discipline (`cyber`, `net`, `trade` or `ai`), pixel width, samples and zero-based tier. The other two commands render the lab miniatures and sailboat. The browser composites the terrain with interactive markers and moving layers. Only visible islands load their terrain.

#### Updating a visual briefing

The deployment build copies pre-rendered clips. For a changed lesson, run the production build once for the fonts, then render the lesson by ID.

```powershell
node tools/briefings.js cyber-cia
```

The renderer needs Chrome and ffmpeg with libvpx. Set `CHROME_BIN` to use another Chromium executable. Omit the ID to render the whole set. Rebuild before testing. Each 21-second loop includes three captioned steps and no audio track.

### Curriculum

[Roadmap JSON](site/data/roadmap.json)

Each module has one or more lessons. Complete all its lessons to fill the node. Exam tags indicate related study topics and do not confer credentials or claim full exam coverage.

The [objective map](https://404migznotfound.github.io/skillgrid/data/objectives.json) lists the practical checks, prerequisites, study topics and transfer tasks for each tier. Counts below are lessons.

| Path | Beginner | Intermediate | Advanced | Mastery | Labs | XP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cybersecurity | 13 | 14 | 9 | 10 | 46 | 7,750 |
| Networking | 12 | 10 | 11 | 10 | 43 | 7,300 |
| Trading | 9 | 10 | 11 | 12 | 42 | 7,150 |
| Artificial Intelligence | 10 | 12 | 8 | 10 | 40 | 6,700 |
| Music | 10 | 10 | 10 | 11 | 41 | 7,250 |
| Software Engineering & System Design | 12 | 11 | 10 | 10 | 43 | 7,350 |
| Game Dev & Physics | 11 | 10 | 11 | 10 | 42 | 7,300 |
| Cloud & DevOps | 12 | 11 | 10 | 10 | 43 | 7,350 |

Each island starts with shared foundations. Complete the other buildings in parallel and finish all their exercises before the tier finale. Historical completion and quiz data survive the expanded prerequisites. An existing quiz can resume when its new prerequisites are satisfied. Badges reflect the expanded requirements.

The 144 additional exercises use local models. Each presents two or three changing scenarios, followed by a transfer check and a quiz. Expression editors support a documented subset of arithmetic, SQL or configuration syntax. Infrastructure, market and engine tasks are simulations. Professional readiness also needs external practice with real tools, independent projects and current exam objectives.

#### Study areas

- **Cybersecurity** — Review security controls, identity, PKI, incidents, enterprise access and governance. Scope, scanning, web access and privilege escalation lessons use synthetic reports and defensive authorization decisions.
- **Networking** — Follow packets, allocate subnets, evaluate ordered policies and test route withdrawal, overlay choices and failover.
- **Trading** — Compare fills and spreads, model equity risk, and evaluate costs, derivative sensitivities and portfolio ratios on fictional series.
- **AI** — Clean data, inspect residuals, compare metrics, evaluate retrieval and supervise a tool workflow with missing approvals.

The source roadmap retains historical exam labels for compatibility. The active course omits retired labels. See [Microsoft AI-900](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-900), [Microsoft AI-102](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-102) and [AWS Machine Learning Specialty](https://aws.amazon.com/certification/certified-machine-learning-specialty/).

Eight tracks span 114 modules, 340 guided labs and 680 quiz questions across four tiers for 58,150 base XP. The earlier 196 lessons retain their IDs and XP.

1. **Predict** — Explore the diagram and predict an outcome. Each wrong choice gets a specific hint.
2. **Practice** — Change the controls and inspect the result. Start over clears the attempt while preserving earned XP.
3. **Apply** — Solve a different case, then pass the final knowledge check. Locked labs stop before the assessment.

<details>
<summary>Player guide and workshop controls</summary>

#### Exploring the islands

Each discipline has four islands, one per tier. Drag to explore, pinch or use the zoom buttons to look closer, and jump between islands on the mini-map. Choose a building’s label to open a module. Small circular stops open related lessons or a practice drill. Crowns mark the end of each tier. Use WASD or the arrow keys to move between quests, Enter to start and Escape to close the active view. A list view is also available.

Try the live preview before starting. For example, switch off a security layer, pause a packet in transit, drag an order line or change a model weight. **Watch Visual Briefing** loads a captioned local video with notes or illustrated lesson cards for Music.

Click the boat, lighthouse, radio tower and buildings to discover their reactions. Select one of ten portraits in **Profile / Sync**. Your chosen portrait and speed rewards travel with Save Codes and cloud progress. Earlier six-field codes still import.

#### Learning and building

- On **Map**, open **Recommended next** for placement and review. A placement result opens a route without granting skipped XP, trophies or completion. You can return to earlier lessons. Each independent recall moves the next review further out. A miss or hint brings it back to the next day.
- In **Labs**, choose **Scenarios** for 32 guided cases, or use the free sandbox for experiments. Save a project in this browser or move it with JSON. The lesson previews below the workshop have independent controls. The simulations use small local datasets and simplified rules.
- Open **Daily challenges** for three activities and a rotating weekly event. Replaying a cleared activity preserves its reward without awarding it twice.
- In **Vault**, open **My Island** to choose a piece, then tap a free plot. You can also use the arrow buttons, select a piece, flip it, move it, store it or undo an edit. Skill Coins buy cosmetic items. Course requirements are the same for everyone.
- Use **Knowledge Radar** to find weak topics. Follow a career route, tackle multi-stage capstones, or open **Portfolio** to export a local report and earned PDF certificates. These are personal study records. Exports stay private until you share them.
- In **Profile / Sync**, open settings to customize Sprig, weather and your display name.

#### Engineering workshops

- [Software Engineering & System Design](https://404migznotfound.github.io/skillgrid/#/software) — compare routing policies under load, replay a Git branch and inspect SQL joins with or without an index.
- [Game Dev & Physics](https://404migznotfound.github.io/skillgrid/#/game) — launch projectiles, step through jump timing and connect enemy states. Tap a source and destination to wire each transition.
- [Cloud & DevOps](https://404migznotfound.github.io/skillgrid/#/cloud) — build release pipelines, repair container port mappings and change a replica pool under load.

Each of these tracks includes its original 24 workshops plus new practical exercises. Use the same sandbox in previews, lessons and timed practice. **Check result** evaluates the actions and settings you tried. In recovery exercises, reproduce the failure before applying a fix. Resetting the sandbox clears the local experiment.

The simulations run entirely in the browser with small teaching datasets. They never execute Git commands, run external queries, access containers or deploy infrastructure. The traffic model caps each node at six connections. SQL row counts exclude index construction. The replica model fits a target load within minimum and maximum limits. Certification tags identify related topics. Unreal Engine fundamentals is a study topic.

#### Music studio

Open [Music](https://404migznotfound.github.io/skillgrid/#/music) and enable the speaker to hear the instruments. Tap a piano key to focus the instrument, then use the printed shortcuts for C3–C5. Try the scale and chord guides, select pitches and play them together. The staff shows clefs, key signatures and note lengths. Select **Read rhythm** to identify a duration in 4/4. Choose frets and strum up or down, or tap the drum pads with keys 1–4 to check your tempo. Switch tracks or click away from the instrument to use map shortcuts.

**Fifths** shows the key signature and relative minor. **Rhythm** lets you tap your own percussion hits into a blank 2/4, 3/4, 4/4 or 6/8 bar. **Intervals** plays an isolated pair of notes to identify by ear.

The four tiers group selected theory and practical skills from introductory reading through Grade 8 topics. ABRSM and Trinity tags are approximate study references. These independent exercises do not replace either board's syllabus, repertoire or examinations.

#### Practice and rewards

In **Labs**, select an exercise from the illustrated index to try its live preview. On phones, tap **Choose lab** to open the index. **Quick play** goes straight to the exercise. Timed challenges allow ten seconds per estimated lesson minute, with a 45-second minimum. Restarting creates a fresh attempt. Quick play leaves XP unchanged. After completing a quest, the first timed clear can award 5, 10 or 15 bonus XP. The multiplier grows with consecutive correct steps and resets on a miss. Finishing within 60% of the target allows up to 3×, within 85% up to 2×, and otherwise 1×. Practice never advances quiz checkpoints. Personal best times are local to this browser, profile and reset period. Use the quest link to return to the graded path.

**Vault** opens your collection of trophies and study badges. Select a medal to see its requirements and progress. Study badges link back to their corresponding tier.

Each tier ends in a crown node. Completing every lesson in that tier earns its study badge. The badge represents course progress, with exam topics listed in the Vault. The HUD shows total XP and fills its bar every 500 XP. Ranks advance every five levels. Badges, levels and rank derive from the same completions that sync across devices.

Sound effects start muted. The speaker button saves the preference locally as `skillgrid.fx`. Reduced-motion mode disables automatic playback, camera easing and celebration effects.

</details>

### Save and sync

The profile icon opens **Profile / Sync**. Copy or import a private progress code without an account. Sign in with GitHub or email and password to merge guest progress with your saved lessons, quiz bests and streak. Use **Sync now** to refresh after changing devices.

#### Progress and privacy

Version 4 adds a separate journal for review history, world layouts and challenges. It preserves earlier saves and supports SG1, SG1Z, SG4 and SG4Z codes. A failed upload leaves pending work on the device. Check sync status before changing devices. Sandbox experiments use IndexedDB and separate JSON files. Save codes do not include experiment files.

The app reads earlier completions and local streak dates from `skillgrid.progress.v1`. Each new completion and day gets its own key under `skillgrid.progress.v3.`. Tabs listen for changes. Reset moves to a new epoch before clearing old data. Selecting a track only writes `skillgrid.track`.

Use `#/cyber/cyber-1` to reopen a specific lesson or `#/cyber/cyber-cia-module` for a module. The Labs and Vault views use `#/cyber/labs` and `#/cyber/badges`. Reloading practice restarts that exercise. Completing the unseen case saves a quiz checkpoint. A correct review adds a practice date without duplicate XP.

Guest learning data stays in the current browser until exported or merged on sign-in. Authenticated accounts have separate caches and owner-only records in Supabase. Clearing browser storage removes unsynced local data. In a shared environment, use separate browser profiles. Progress and quizzes are client-side learning aids, unsuitable for certified assessments.

#### Simulation limits

- The shell, contact search, agent and scope exercises use local fixtures. No operating-system commands, database operations, password attacks or external actions run.
- Market exercises use fictional prices and simplified fills. The basic replay uses closing prices and exact fills. Separate exercises model execution gaps and slippage. These are educational examples, not investment advice.
- The Python lab evaluates predefined transformations. The attention lab uses an illustrative causal scoring rule. It does not call a trained model or replicate a specific tokenizer.

### Deployment

Pages serves only the built `dist/` folder. In [Settings → Pages](https://github.com/404MigzNotFound/skillgrid/settings/pages), select **GitHub Actions** as the source. The [deployment workflow](https://github.com/404MigzNotFound/skillgrid/actions) checks all 340 labs in graded, quick and timed modes, 1,360 wrong-answer hints, 32 cases and eight capstones in Chrome, deploys on every push to main, and checks the published commit, roadmap and core assets. You can also run it from the Actions tab.

Review the staged changes before publishing. A push to `main` triggers the Pages workflow.

```powershell
git status --short
git add -- docs/media site tools tests sdk/package.json supabase/user_progress.sql supabase/living_world.sql SUPABASE.md .github/workflows/deploy.yml README.md package-lock.json package.json utilities.css serve.js build.js .gitignore
git diff --cached --stat
git commit -m "Update Skillgrid lessons"
git push origin main
```

### Further reading

- [CISSP exam outline](https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline) and [SIE outline](https://www.finra.org/sites/default/files/SIE_Content_Outline.pdf)
- [Azure administration](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104), [Terraform Associate](https://developer.hashicorp.com/certifications/terraform-associate) and [AWS ML Engineer](https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/)
- [Unity Associate Programmer](https://unity.com/products/unity-certifications/associate-programmer) and [ABRSM theory topics](https://www.abrsm.org/sites/default/files/2023-09/theory-syllabus-sheet-2020-g6-8.pdf)

- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [parameterized queries](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [NIST incident response](https://csrc.nist.gov/Projects/incident-response)
- [IPv4 point-to-point links, RFC 3021](https://www.rfc-editor.org/rfc/rfc3021)
- [Investor.gov order types](https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders)
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)
- [CISA phishing and MFA](https://www.cisa.gov/sites/default/files/2024-02/Update%20to%20Phishing%20General%20Security%20Postcard_01.01.2024.pdf)
- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [agent security](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html)
- [DHCP, RFC 2131](https://www.rfc-editor.org/info/rfc2131/) and [HTTP semantics, RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Investor.gov diversification](https://www.investor.gov/additional-resources/general-resources/publications-research/info-sheets/beginners-guide-asset) and [fees](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/updated)
- [Classification metrics](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)

</details>

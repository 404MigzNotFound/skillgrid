# Skillgrid

[Open Skillgrid](https://404migznotfound.github.io/skillgrid/) · [Roadmap JSON](site/data/roadmap.json) · [Deployments](https://github.com/404MigzNotFound/skillgrid/actions)

50 modules across four tiers contain 99 guided labs, 198 questions and 16,150 XP. The four-track curriculum keeps all 72 earlier lessons and adds 27 new ones.

1. **Predict** — Explore the diagram and predict an outcome. Each wrong choice gets a specific hint.
2. **Practice** — Change the controls and inspect the result. Start over clears the attempt while preserving earned XP.
3. **Apply** — Solve a different case, then pass the final knowledge check. Locked labs stop before the assessment.

## Save and sync

The avatar opens **Profile / Sync**. Copy or import a private progress code without an account. Sign in with GitHub or email and password to merge guest progress with your saved lessons, quiz bests and streak. Use **Sync now** to refresh after changing devices.

See the [Supabase setup guide](SUPABASE.md), [database schema and policies](supabase/user_progress.sql) and [public client settings](site/config.js). Only the public project URL and publishable key belong in the client.

## Curriculum

Each module has one or more lessons. Complete all its lessons to fill the node. Exam tags indicate related study topics and do not confer credentials or claim full exam coverage.

| Path | Beginner | Intermediate | Advanced | Mastery | Labs | XP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cybersecurity | 4 | 4 | 3 | 3 | 27 | 4,450 |
| Networking | 3 | 3 | 3 | 3 | 26 | 4,250 |
| Trading | 3 | 3 | 3 | 3 | 24 | 3,950 |
| Artificial Intelligence | 3 | 3 | 3 | 3 | 22 | 3,500 |

### Study areas

- **Cybersecurity** — Review security controls, identity, PKI, incidents, enterprise access and governance. Scope, scanning, web access and privilege escalation lessons use synthetic reports and defensive authorization decisions.
- **Networking** — Follow packets, allocate subnets, evaluate ordered policies and test route withdrawal, overlay choices and failover.
- **Trading** — Compare fills and spreads, model equity risk, and evaluate costs, derivative sensitivities and portfolio ratios on fictional series.
- **AI** — Clean data, inspect residuals, compare metrics, evaluate retrieval and supervise a tool workflow with missing approvals.

The requested legacy exam labels remain marked as retired. See [Microsoft AI-900](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-900), [Microsoft AI-102](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-102) and [AWS Machine Learning Specialty](https://aws.amazon.com/certification/certified-machine-learning-specialty/).

## Run locally

Use Node.js 22 or 24. The source preview and unit tests run without packages. For a local preview with sign-in, use the production build below and configure an allowed local redirect in a development project.

```powershell
git clone https://github.com/404MigzNotFound/skillgrid.git
Set-Location skillgrid
npm.cmd test
npm.cmd start
```

Open [the source preview](http://127.0.0.1:4173/). Stop it with Ctrl+C before running the browser tests. The JSON loader uses HTTP, so opening the HTML file directly will not work.

## Architecture

The static SPA uses browser ES modules and SVG. Production combines four local layout utilities and Inter. The preview uses system fonts. No analytics, accounts, API keys or remote model calls are required.

```text
.github/workflows/deploy.yml    Build, test and publish on main
.gitignore
README.md
package.json                    Scripts and build-only dependencies
build.js                        Copy static files, Inter font and license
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
  assessment.js                 Alternating assessment cases
  core.js                       Progress, subnet, trading and AI math
  art.js                        Icons, pixel badges and skyline SVG
  widgets.js                    Shared controls, flows and lab events
  exercises.js                  Scenario, classification and sequencing controllers
  simulators.js                 Interactive calculations and live charts
  security.js                   Original cybersecurity labs
  network.js                    Original networking labs
  trading.js                    Original trading labs and candle chart
  ai.js                         Original AI labs
  style.css                     Components and responsive styles
  tailwind.css                  Source-preview utilities
sdk/package.json                Pinned SDK and bundler for production
supabase/user_progress.sql      Table, grants and owner policies
SUPABASE.md                     Setup and troubleshooting
tests/
  sync.test.js                  Merge, offline, storage and code tests
  rls.sql                       Disposable PostgreSQL policy checks for CI
  mock-client.js                Isolated auth and sync fixture for Chrome
  core.test.js                  Logic, migration and lab regression tests
  browser.js                    Chrome end-to-end checks
  scenarios.js                  Sample actions for every challenge
```

### Edit a module

1. In [the roadmap](site/data/roadmap.json), each path has module nodes. Each node has a tier, topic, certification tags and an ordered lessons array.
2. Keep lesson IDs and XP stable. Preserve prior orders for migration and set each lesson’s prerequisites to the preceding lesson IDs. The course loader flattens lessons for progression.
3. Give each lesson three diagram labels, two short teaching points, a worked example, a practice task, two quizzes with distractor hints and two transfer cases.
4. Implement the controller or use a drill in exercises.js. Update the test solution and run both suites. The Chrome suite plays every lab with a fresh local profile.

### Progress and privacy

The app reads earlier completions and local streak dates from `skillgrid.progress.v1`. Each new completion and day gets its own key under `skillgrid.progress.v3.`. Tabs listen for changes. Reset moves to a new epoch before clearing old data. Selecting a track only writes `skillgrid.track`.

Use `#/cyber/cyber-1` to reopen a specific lesson or `#/cyber/cyber-cia-module` for a module. The Labs and Achievements views use `#/cyber/labs` and `#/cyber/badges`. Reloading practice restarts that exercise. Completing the unseen case saves a quiz checkpoint. A correct review adds a practice date without duplicate XP.

Guest learning data stays in the current browser until exported or merged on sign-in. Authenticated accounts have separate caches and a private row in Supabase. Clearing browser storage removes unsynced local data. In a shared environment, use separate browser profiles. Progress and quizzes are client-side learning aids, unsuitable for certified assessments.

### Simulation limits

- The shell, contact search, agent and scope exercises use local fixtures. No operating-system commands, database operations, password attacks or external actions run.
- Market exercises use fictional prices and simplified fills. The basic replay uses closing prices and exact fills. Separate exercises model execution gaps and slippage. These are educational examples, not investment advice.
- The Python lab evaluates predefined transformations. The attention lab uses an illustrative causal scoring rule. It does not call a trained model or replicate a specific tokenizer.

## Production build and deployment

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run install:sdk
npm.cmd run build
npm.cmd run test:browser
node serve.js --dist
```

The browser test uses Google Chrome by default. Set CHROME_BIN to use a local Chromium executable. Pages serves only the built `dist/` folder. In [Settings → Pages](https://github.com/404MigzNotFound/skillgrid/settings/pages), select **GitHub Actions** as the source. The workflow checks all 99 labs and 396 wrong-answer hints in Chrome, deploys on every push to main, and checks the published commit, roadmap and core assets. You can also run it from the Actions tab.

After editing files in the cloned repository, review your changes and push them.

```powershell
git status --short
git add -- site tests sdk/package.json supabase/user_progress.sql SUPABASE.md .github/workflows/deploy.yml README.md package-lock.json package.json utilities.css serve.js build.js .gitignore
git diff --cached --stat
git commit -m "Update Skillgrid lessons"
git push origin main
```

## Further reading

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

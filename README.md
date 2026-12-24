# Skillgrid

[Open Skillgrid](https://404migznotfound.github.io/skillgrid/) · [Roadmap JSON](site/data/roadmap.json) · [Deployments](https://github.com/404MigzNotFound/skillgrid/actions)

Four paths, 72 interactive lessons and 144 quiz questions. Each level has six lessons. Pick a level to browse, or follow the next glowing node to earn XP in order.

1. **Learn** — Explore three short steps, including a worked example.
2. **Practice** — Finish an exercise. The Labs tab jumps straight to the exercise at any level.
3. **Quiz** — Answer two questions with feedback. Solving a lesson unlocks the next one. Locked lessons support unscored practice.
4. **Apply** — Finish each path with a three-decision case. Investigate an account incident, trace an outage, audit a paper strategy or supervise a scheduling assistant.

| Path | Beginner | Intermediate | Advanced |
| --- | --- | --- | --- |
| Cybersecurity | Network Basics · Linux Essentials · Security Goals · Identity & MFA · Phishing Triage · Least Privilege | Cryptography · Data Handling · Web App Security · Session Safety · Recovery Planning · Patch Rollout | Ethical Hacking · Threat Modeling · Alert Quality · SOC & Defense · Incident Response · SOC Capstone |
| Networking | OSI Model · TCP/IP · Network Devices · Address Layers · TCP vs UDP · DHCP Leases | Subnetting · Subnet Planning · Routing & Switching · VLAN Design · NAT & Ports · Latency & Capacity | Firewalls · DNS & HTTP · DNS Caching · IPv6 Addresses · HTTP Diagnosis · Outage Capstone |
| Trading | Market Mechanics · Price Action · Profit & Return · Order Book Depth · Market Structure · Volatility | Technical Indicators · Position Sizing · Risk Management · Drawdown · Leverage & Loss · Portfolio Risk | Order Types · Trade Expectancy · Algorithmic Basics · Backtest Bias · Trade Journal · Strategy Capstone |
| Artificial Intelligence | Math Foundations · Python for AI · Features & Labels · Mean & Median · Probability · Data Splits | Machine Learning · Gradient Descent · Classification · Precision & Recall · Neural Networks · Overfitting | Embeddings · LLMs & Prompts · Prompt Design · Retrieval & RAG · AI Agents · Agent Capstone |

## Run locally

Use Node.js 22 or 24. No packages are needed for the source preview or unit tests.

```powershell
git clone https://github.com/404MigzNotFound/skillgrid.git
Set-Location skillgrid
npm.cmd test
npm.cmd start
```

Open [the source preview](http://127.0.0.1:4173/). Stop it with Ctrl+C before running the browser tests. The JSON loader uses HTTP, so opening the HTML file directly will not work.

## Architecture

The static SPA uses browser ES modules and SVG. Tailwind generates the production utilities. The source preview has the same layout utilities plus system fonts. No analytics, accounts, API keys or remote model calls are required.

```text
.github/workflows/deploy.yml    Build, test and publish on main
.gitignore
README.md
package.json                    Scripts and build-only dependencies
build.js                        Copy static files, Inter font and license
serve.js                        Loopback preview server
utilities.css                   Tailwind entry and production font face
site/
  index.html                    SPA entry, no routing rewrites needed
  mark.svg                      Brand and favicon
  data/roadmap.json             Paths, nodes, prerequisites and quizzes
  app.js                        Views, dialogs, challenge and quiz gates
  core.js                       Progress, subnet, trading and AI math
  art.js                        Icons, pixel badges and skyline SVG
  widgets.js                    Shared controls, flows and lab events
  exercises.js                  Scenario, classification and sequencing controllers
  simulators.js                 19 interactive calculations and live charts
  security.js                   Original cybersecurity labs
  network.js                    Original networking labs
  trading.js                    Original trading labs and candle chart
  ai.js                         Original AI labs
  style.css                     Components and responsive styles
  tailwind.css                  Source-preview utilities
tests/
  core.test.js                  Logic and 72 lab solutions
  browser.js                    Chrome end-to-end checks
  scenarios.js                  Sample actions for all 72 challenges
```

### Edit a module

1. Edit a node in [the complete roadmap](site/data/roadmap.json). Keep IDs stable to preserve saved progress. The map uses two rows of three nodes per level.
2. Each node defines `id`, `title`, `icon`, `level`, `requires`, `minutes`, `xp`, `summary`, `points`, `lab`, `task`, `route`, `example` and two `quizzes`. Each answer is a zero-based index into its choices. `requires` lists every earlier node to prevent gaps after an upgrade.
3. Use a subject controller, or add `drill` with kind `sort`, `select`, `case`, `order` or `tune`. A `tune` lab needs a calculation in `simulators.js`. Render with `ui.html`, listen via `ui.act` and `ui.change`, and call `ui.pass()` when the task is solved. Escape user text before inserting markup.
4. Update the corresponding test solution. The browser checks use Chrome installed on the runner.

### Progress and privacy

The key `skillgrid.progress.v1` stores completed IDs, local practice dates and the last path in localStorage. Each node awards 100, 150 or 200 XP once, for 10,800 XP total. Every 500 XP raises your level. Correct reviews count for streaks. A missed full day breaks a streak. Use the avatar to review or reset progress.

Quiz checkpoints save after a scored lab and its first correct answer. Reopen that lesson from the roadmap to resume. Existing learners retain valid completions, XP and streak dates from the original six-lesson paths. New lessons are left open for them to complete in order. Full-path badges now require all 18 lessons.

Data stays in the current browser profile and origin. Clearing site storage removes it. Progress and quizzes are client-side learning aids, unsuitable for certified assessments.

### Simulation limits

- The shell, contact search, agent and scope exercises use local fixtures. No operating-system commands, database operations, password attacks or external actions run.
- Market exercises use fictional prices and simplified fills. The replay uses closes, the first exit wins, and it assumes no gap or slippage. These are educational examples, not investment advice.
- The Python lab evaluates predefined transformations. The attention lab uses an illustrative causal scoring rule. It does not call a trained model or replicate a specific tokenizer.

## Production build and deployment

```powershell
npm.cmd install --ignore-scripts
npm.cmd run build
npm.cmd run test:browser
node serve.js --dist
```

The browser test requires Google Chrome. Pages serves only the built `dist/` folder. In [Settings → Pages](https://github.com/404MigzNotFound/skillgrid/settings/pages), select **GitHub Actions** as the source. The workflow runs all 72 labs and 144 questions in Chrome, deploys on every push to main, and checks the published commit, roadmap and core assets. You can also run it from the Actions tab.

After editing files in the cloned repository, review your changes and push them.

```powershell
git status --short
git add -- site tests .github/workflows/deploy.yml README.md package.json utilities.css serve.js build.js .gitignore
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

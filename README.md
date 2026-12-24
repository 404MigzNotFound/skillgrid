# Skillgrid

[Open Skillgrid](https://404migznotfound.github.io/skillgrid/) · [Roadmap JSON](site/data/roadmap.json) · [Deployments](https://github.com/404MigzNotFound/skillgrid/actions)

Four paths, 24 hands-on labs and 24 knowledge checks. Start any path, solve a challenge and pass its quiz to open the next node. The Labs tab offers unscored practice ahead of the roadmap.

| Path | Beginner | Intermediate | Advanced |
| --- | --- | --- | --- |
| Cybersecurity | Network Basics · Linux Essentials | Cryptography · Web App Security | Ethical Hacking · SOC & Defense |
| Networking | OSI Model · TCP/IP | Subnetting · Routing & Switching | Firewalls · DNS & HTTP |
| Trading | Market Mechanics · Price Action | Technical Indicators · Risk Management | Order Types · Algorithmic Basics |
| Artificial Intelligence | Math Foundations · Python for AI | Machine Learning · Neural Networks | LLMs & Prompts · AI Agents |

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
  security.js                   Six cybersecurity labs
  network.js                    Six networking labs
  trading.js                    Six trading labs and candle chart
  ai.js                         Six AI labs
  style.css                     Components and responsive styles
  tailwind.css                  Source-preview utilities
tests/
  core.test.js                  Logic and 24 lab solutions
  browser.js                    Chrome end-to-end checks
  scenarios.js                  Sample actions for all 24 challenges
```

### Edit a module

1. Edit a node in [the complete roadmap](site/data/roadmap.json). Keep IDs stable to preserve saved progress. The map uses two rows of three nodes per subject.
2. Each node defines `id`, `title`, `icon`, `level`, `requires`, `minutes`, `xp`, `summary`, `points`, `lab`, `task` and `quiz`. The quiz answer is a zero-based index into its choices.
3. Match the lab name to a subject controller. Render with `ui.html`, listen via `ui.act` and `ui.change`, and call `ui.pass()` when the task is solved. Escape user text before inserting markup.
4. Update the corresponding test solution. The browser checks use Chrome installed on the runner.

### Progress and privacy

The key `skillgrid.progress.v1` stores completed IDs, local practice dates and the last path in localStorage. Each node awards 100, 150 or 200 XP once, for 3,600 XP total. Every 500 XP raises your level. Correct reviews count for streaks. A missed full day breaks a streak. Use the avatar to review or reset progress.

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

The browser test requires Google Chrome. Pages serves only the built `dist/` folder. In [Settings → Pages](https://github.com/404MigzNotFound/skillgrid/settings/pages), select **GitHub Actions** as the source. The workflow runs all 24 labs in Chrome, deploys on every push to main, and checks the published commit, roadmap and core assets. You can also run it from the Actions tab.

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

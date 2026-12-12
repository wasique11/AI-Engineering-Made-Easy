// Phase 1, section 2: Software Engineering
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const commit = (sx, sy, id, o = {}) => ({ type: 'ball', ...(() => { const [x, y] = xy(sx, sy); return { x, y }; })(), r: 9, c: o.c || 'b', label: id, ...o });

export default [
  {
    id: 'p1-2-git-and-github', minutes: 15, level: 'Beginner',
    summary: 'Git records every change to your code as commits; GitHub hosts the repository and adds pull requests for review.',
    keywords: ['git', 'commit', 'branch', 'merge', 'pull request', 'push', 'pull', 'remote', 'staging area', 'rebase'],
    goals: ['Explain what a commit is', 'Work on a branch and merge it', 'Push and pull with a remote', 'Use pull requests for review'],
    what: '**Git** is a version control system: it stores snapshots of your project called **commits**, each pointing to its parent, so you can see who changed what and return to any earlier state. **GitHub** is a hosting service for Git repositories that adds collaboration tools such as pull requests, code review, issues and automated checks.',
    why: 'AI projects change constantly: prompts, data pipelines, evaluation code, model settings. Without version control, a bad change to a prompt template is hard to find and impossible to undo cleanly. Git gives every change a history and a reason, and branches let several people experiment without breaking the main code.',
    analogy: 'Commits are save points in a game that you can always reload. A branch is a parallel save slot where you try a risky route; merging copies the progress you liked back into the main slot.',
    steps: [
      S('Stage, then commit', 'BASICS', 'You edit files in the working tree. `git add` puts chosen changes in the **staging area**. `git commit` turns the staged changes into a permanent snapshot with a message, an author and a unique hash.', {
        ents: {
          wt: card(-230, 0, 'working tree', ['prompts.py  (modified)', 'eval.py     (modified)'], { tone: 'amber' }),
          st: card(0, 0, 'staging area', ['prompts.py'], { tone: 'blue' }),
          c1: commit(230, 0, 'a1f3', { c: 'g' }),
        },
        links: { add: ln('wt', 'st', { label: 'git add prompts.py' }), cm: ln('st', 'c1', { label: 'git commit' }) },
      }, { hud: [['Commits', 1], ['Uncommitted', 'eval.py', 'warn']], events: [pk('add', 'prompts.py', { c: 'message' }), pk('cm', 'snapshot', { c: 'response' })] }),
      S('History is a chain of commits', 'HISTORY', 'Each new commit points to the one before it. `main` is just a movable label on the latest commit. `git log` walks the chain backwards, and `git diff a1f3 c7d2` shows exactly what changed between two points.', {
        ents: {
          wt: null, st: null,
          c1: commit(-200, 0, 'a1f3'), c2: commit(-70, 0, 'b2e9'), c3: commit(60, 0, 'c7d2', { c: 'g', tag: { t: 'main', c: 'g' } }),
        },
        links: { add: null, cm: null, p2: ln('c2', 'c1'), p3: ln('c3', 'c2') },
      }, { hud: [['Commits', 3], ['HEAD', 'main']] }),
      S('Branch to experiment safely', 'BRANCH', '`git switch -c new-prompt` creates a branch label at the current commit. New commits move only that label. `main` stays untouched, so a failed experiment never breaks working code.', {
        ents: {
          b1: commit(130, -90, 'd4a0', { c: 'p' }), b2: commit(250, -90, 'e5b1', { c: 'p', tag: { t: 'new-prompt', c: 'p' } }),
        },
        links: { q1: ln('b1', 'c3'), q2: ln('b2', 'b1') },
      }, { hud: [['Branches', 2], ['main changed', 'no', 'good']] }),
      S('Merge the work back', 'MERGE', 'When the experiment passes review and evaluation, merge it. Git creates a merge commit with two parents, or fast-forwards `main` if nothing else changed. If both sides edited the same lines, Git stops and asks you to resolve the conflict.', {
        ents: {
          c3: commit(60, 0, 'c7d2', { c: 'b' }),
          m: commit(370, 0, 'f6c8', { c: 'g', tag: { t: 'main', c: 'g' } }),
        },
        links: { m1: ln('m', 'c3', { curve: 0.12 }), m2: ln('m', 'b2') },
      }, { hud: [['Branches', 2], ['Merge parents', 2]] }),
      S('GitHub: push, review, merge', 'COLLABORATE', 'Your laptop and GitHub each hold a full copy. `git push` uploads your branch. A **pull request** shows the diff, runs automated tests and collects review comments. After approval it is merged on GitHub, and teammates `git pull` to get it.', {
        ents: {
          c1: null, c2: null, c3: null, b1: null, b2: null, m: null,
          me: laptop(...xy(-230, 40), { label: 'your laptop', icon: 'terminal' }),
          gh: cld(...xy(20, -40), { label: 'GitHub repository', icon: 'globe' }),
          pr: card(250, -120, 'pull request #42', ['new-prompt -> main', 'checks: 2 passed', 'review: approved'], { tone: 'green' }),
          mate: laptop(...xy(230, 90), { label: 'teammate', icon: 'terminal' }),
        },
        links: { push: ln('me', 'gh', { label: 'git push' }), prl: ln('gh', 'pr', { style: 'dashed' }), pull: ln('gh', 'mate', { label: 'git pull' }) },
      }, { hud: [['Copies of repo', 3], ['Reviewers', 1]], events: [pk('push', 'new-prompt', { c: 'request' }), pulse('pr', 'ok'), pk('pull', 'main', { c: 'response' })] }),
    ],
    examples: [
      'Keeping prompt templates in the repository so a prompt change is reviewed in a pull request like any other code change.',
      'Running evaluation tests automatically on every pull request with GitHub Actions and blocking merges that lower the score.',
      'Using `git bisect` to find which commit made an answer-quality regression appear.',
    ],
    code: { lang: 'bash', title: 'a typical feature workflow', src: `
git switch -c fix-citation-format      # new branch from main
# ...edit files...
git status                             # what changed?
git add app/prompts.py
git commit -m "Ask model to cite sources as [n]"
git push -u origin fix-citation-format # then open a pull request on GitHub

# after the PR is merged
git switch main
git pull                               # bring your main up to date
git branch -d fix-citation-format`, caption: 'Small, focused commits with clear messages make review and `git revert` much easier.' },
    details: [
      'A `.gitignore` file keeps secrets, virtual environments, large datasets and model weights out of the repository.',
      'Large binary files such as model checkpoints do not belong in plain Git; use Git LFS or a dedicated artifact store.',
      '`git revert <hash>` creates a new commit that undoes an old one, which is safe on shared branches. Rewriting shared history with `reset` or force-push is not.',
      'Once a secret is committed it stays in history even after deletion; rotate the secret immediately.',
    ],
    myths: [
      ['"Git and GitHub are the same thing."', 'Git is the version control tool and runs locally. GitHub is one of several services (alongside GitLab and Bitbucket) that host Git repositories.'],
      ['"Deleting a file removes it from the repository."', 'It removes it from future commits. Older commits still contain it, which matters for leaked keys.'],
    ],
    recap: ['Commits are snapshots linked to their parents.', 'Branches isolate work; merging brings it back.', 'Pull requests add review and automated checks before code reaches main.'],
    quiz: [
      Q('What does `git add` do?', ['Uploads changes to GitHub', 'Moves changes into the staging area for the next commit', 'Creates a branch', 'Merges two branches'], 1, '`git add` stages changes. Nothing is recorded in history until `git commit`, and nothing reaches GitHub until `git push`.'),
      Q('You committed an API key and pushed it. What should you do first?', ['Delete the file and commit again', 'Revoke and rotate the key', 'Make the repository private', 'Rename the variable'], 1, 'The key remains in history and may already be copied. Rotating it makes the leaked value useless; cleaning history comes after.'),
      Q('Why work on a branch instead of directly on main?', ['Branches run faster', 'Main stays stable while changes are developed and reviewed', 'Git cannot commit to main', 'Branches use less disk space'], 1, 'A branch isolates unfinished work. Main keeps a known-good version that others can rely on until the branch is reviewed and merged.'),
    ],
    refs: ['git-book', 'github-flow', 'github-pr'],
  },
  {
    id: 'p1-2-linux-fundamentals-and-command-line', minutes: 14, level: 'Beginner',
    summary: 'Navigate files, run programs, chain tools with pipes and inspect processes on the Linux machines where AI services run.',
    keywords: ['linux', 'shell', 'bash', 'terminal', 'pipe', 'grep', 'permissions', 'process', 'ssh', 'path'],
    goals: ['Move around the file system', 'Combine commands with pipes', 'Read file permissions', 'Find and stop processes'],
    what: '**Linux** is the operating system on most servers, containers and GPU machines. The **command line** (a shell such as bash) lets you type commands that manage files, start programs and inspect the system. Small tools do one job each and are combined with **pipes**.',
    why: 'Training jobs, inference servers and Docker containers almost always run on Linux, often on a remote machine with no graphical interface. Reading logs, checking GPU usage, fixing a permission error or restarting a service all happen in a terminal.',
    analogy: 'The shell is a workshop of small hand tools. Each tool does one thing well, and pipes are conveyor belts carrying the output of one tool straight into the next.',
    steps: [
      S('Everything hangs off one tree', 'FILES', 'Linux has a single directory tree starting at `/`. Your home is `/home/you` (shortcut `~`). `pwd` prints where you are, `ls` lists files and `cd` moves. Paths starting with `/` are absolute; others are relative to the current directory.', {
        ents: {
          root: blk(...xy(-220, 0), { w: 2, d: 2, h: 12, color: 'slab', label: '/', icon: 'folder' }),
          home: blk(...xy(-40, -70), { w: 2, d: 2, h: 12, color: 'yellow', label: '/home/you', icon: 'folder' }),
          etc: blk(...xy(-40, 70), { w: 2, d: 2, h: 12, color: 'slab', label: '/etc', icon: 'folder' }),
          proj: blk(...xy(150, -110), { w: 2, d: 2, h: 12, color: 'green', label: '~/bot', icon: 'folder' }),
          logs: blk(...xy(150, 0), { w: 2, d: 2, h: 12, color: 'blue', label: '/var/log', icon: 'folder' }),
        },
        links: { a: ln('root', 'home'), b: ln('root', 'etc'), c: ln('home', 'proj'), d: ln('root', 'logs', { via: [xy(-110, 20)] }) },
      }, { hud: [['pwd', '/home/you/bot']] }),
      S('Pipes chain small tools', 'PIPES', '`cat app.log | grep ERROR | sort | uniq -c | sort -rn | head` reads a log, keeps error lines, counts duplicates and shows the most frequent. Each `|` sends one program\'s output into the next program\'s input.', {
        ents: {
          root: null, home: null, etc: null, proj: null, logs: null,
          t1: blk(...xy(-270, 0), { w: 2, d: 1.6, h: 12, color: 'slab', label: 'cat app.log', icon: 'file' }),
          t2: blk(...xy(-110, 0), { w: 2, d: 1.6, h: 12, color: 'yellow', label: 'grep ERROR', icon: 'search' }),
          t3: blk(...xy(50, 0), { w: 2, d: 1.6, h: 12, color: 'orange', label: 'sort | uniq -c', icon: 'layers' }),
          t4: card(250, 0, 'top errors', ['412 ERROR timeout calling model', ' 37 ERROR rate limited', '  5 ERROR bad JSON'], { tone: 'paper' }),
        },
        links: { p1: ln('t1', 't2', { label: '|' }), p2: ln('t2', 't3', { label: '|' }), p3: ln('t3', 't4', { label: '|' }) },
        flows: [{ route: ['p1', 'p2', 'p3'], kind: 'message', rate: 1.4 }],
      }, { hud: [['Lines read', '1.2M'], ['Errors kept', 454, 'warn']] }),
      S('Permissions decide who can do what', 'PERMISSIONS', '`ls -l` shows strings like `-rw-r-----`: read, write and execute rights for the owner, the group and everyone else. A private key should be readable only by its owner (`chmod 600 key.pem`). Scripts need the execute bit to run directly.', {
        ents: {
          t1: null, t2: null, t3: null, t4: null,
          perm: tbl(0, 0, ['who', 'read', 'write', 'execute'], [['owner (you)', 'yes', 'yes', 'no'], ['group', 'yes', 'no', 'no'], ['others', 'no', 'no', 'no']], { title: '-rw-r-----  secrets.env', hl: { 2: 'g' } }),
          lockI: lock(...xy(230, 10), { label: 'chmod 640' }),
        },
      }, { hud: [['World readable', 'no', 'good']] }),
      S('Processes and signals', 'PROCESSES', 'Every running program is a process with an ID (PID). `ps aux` or `top` list them, `nvidia-smi` shows which processes use the GPU, and `kill PID` sends a signal asking a process to stop. A stuck training job is often found and stopped this way.', {
        ents: {
          perm: null, lockI: null,
          ps: tbl(-120, 0, ['PID', 'CPU%', 'MEM', 'COMMAND'], [['2141', '3', '1.2G', 'uvicorn app:api'], ['3307', '98', '14G', 'python train.py'], ['3310', '0', '20M', 'bash']], { title: 'ps aux', hl: { 1: 'o' } }),
          gpuI: gpu(...xy(210, 0), { label: 'GPU 0: 23.1 / 24 GB' }),
        },
        links: { k: ln('ps', 'gpuI', { label: 'uses' }) },
      }, { hud: [['GPU memory', '96%', 'bad']], events: [note('ps', 'kill 3307 sends SIGTERM', { hold: 1800 }), set({ ps: { rows: [['2141', '3', '1.2G', 'uvicorn app:api'], ['3310', '0', '20M', 'bash']], hl: {} }, gpuI: { label: 'GPU 0: 0.4 / 24 GB' } })] }),
      S('Working on a remote machine', 'REMOTE', '`ssh user@gpu-box` opens a shell on a remote server. `scp` or `rsync` copy files to it. Long jobs run inside `tmux` or a service manager so they survive when your connection drops.', {
        ents: {
          ps: null, gpuI: null,
          me: laptop(...xy(-220, 0), { label: 'your laptop', icon: 'terminal' }),
          box: srv(...xy(160, 0), { n: 3, label: 'gpu-box (Linux)', icon: 'server' }),
        },
        links: { s: ln('me', 'box', { label: 'ssh (encrypted)', style: 'tunnel' }), s2: ln('me', 'box') },
      }, { hud: [['Session', 'tmux'], ['Encrypted', 'yes', 'good']], events: [pk('s2', 'rsync data/', { c: 'request' }), pk('s2', 'logs', { c: 'response', back: true })] }),
    ],
    examples: [
      '`tail -f logs/app.log` follows a running inference server\'s log live.',
      '`df -h` and `du -sh *` find which folder filled the disk with checkpoints.',
      '`watch -n 1 nvidia-smi` refreshes GPU memory and utilisation every second during training.',
    ],
    code: { lang: 'bash', title: 'everyday commands', src: `
cd ~/bot && ls -la                  # move and list, including hidden files
grep -rn "temperature" app/         # find text in all files under app/
wc -l data/train.jsonl              # count lines (examples)
head -n 3 data/train.jsonl          # peek at the first records
chmod 600 ~/.ssh/id_ed25519         # private key: owner read/write only
ps aux | grep train.py              # is training still running?
kill 3307                           # ask PID 3307 to stop (SIGTERM)
export LOG_LEVEL=debug              # set a variable for child processes`, caption: 'Add `--help` or run `man <command>` to see every option of a tool.' },
    details: [
      'Standard output (stdout) and standard error (stderr) are separate streams; `2>&1` merges them and `> file` redirects output to a file.',
      'Exit codes report success (`0`) or failure (anything else); scripts and CI pipelines rely on them.',
      '`sudo` runs a command with administrator rights. Avoid running application services as root.',
      'Most container images are minimal Linux systems, so the same commands work inside `docker exec -it container sh`.',
    ],
    myths: [
      ['"The command line is only for experts."', 'A dozen commands cover most daily work, and they are the only interface on many servers.'],
      ['"kill always forces a process to stop."', 'By default it sends SIGTERM, which a program can handle to shut down cleanly. `kill -9` (SIGKILL) forces it and skips cleanup.'],
    ],
    recap: ['One directory tree, navigated with cd, ls and pwd.', 'Pipes combine small tools into powerful one-liners.', 'Permissions protect files; ps, top and kill manage processes.'],
    quiz: [
      Q('What does the `|` in `cat log | grep ERROR` do?', ['Runs both commands at the same time on different files', 'Sends the output of cat into grep as input', 'Saves the output to a file named grep', 'Compares two files'], 1, 'A pipe connects the standard output of the first command to the standard input of the second.'),
      Q('Which permission string is right for a private SSH key?', ['-rwxrwxrwx', '-rw-r--r--', '-rw-------', '-r--r--r--'], 2, 'Only the owner should read or write a private key. SSH refuses to use keys that others can read.'),
    ],
    refs: ['bash-manual'],
  },
  {
    id: 'p1-2-environment-variables-and-configuration-management', minutes: 12, level: 'Beginner',
    summary: 'Keep settings that change between environments, and secrets, out of code by reading them from the environment.',
    keywords: ['environment variables', 'config', '.env', 'os.environ', 'twelve-factor', 'pydantic-settings', 'secrets', 'settings'],
    goals: ['Read an environment variable in Python', 'Separate config from code', 'Validate settings at startup', 'Keep secrets out of the repository'],
    what: 'An **environment variable** is a named string that the operating system passes to a process, such as `OPENAI_API_KEY` or `LOG_LEVEL`. **Configuration management** is the practice of keeping everything that differs between development, testing and production (URLs, keys, model names, limits) outside the code and loading it at startup.',
    why: 'The same container image should run on a laptop and in production with different databases, model endpoints and credentials. Hard-coded settings force code changes for each environment and tempt people to commit secrets. Reading configuration from the environment keeps one build and many deployments.',
    analogy: 'The code is a recipe; configuration is the shopping list for today\'s kitchen. The recipe stays the same whether you cook at home or in a restaurant, but the ingredients and the oven differ.',
    steps: [
      S('Hard-coded settings cause trouble', 'PROBLEM', 'Writing `API_KEY = "sk-..."` and `DB_URL = "localhost"` in source code means the key ends up in Git and every deployment needs a code edit. Production accidentally pointing at a development database is a classic outage.', {
        ents: { code: card(0, 0, 'settings.py (bad)', [{ t: 'API_KEY = "sk-live-9f2..."', c: 'r', b: true }, { t: 'DB_URL = "postgres://localhost/dev"', c: 'r' }, 'MODEL = "small-v1"'], { tone: 'red' }) },
      }, { hud: [['Secrets in Git', 1, 'bad']] }),
      S('The process inherits an environment', 'ENVIRONMENT', 'When a shell, Docker or a platform starts your program, it passes a set of variables. Python reads them through `os.environ`. The same code gets different values in each place it runs.', {
        ents: {
          code: null,
          dev: laptop(...xy(-240, -80), { label: 'dev: LOG_LEVEL=debug' }),
          prod: srv(...xy(-240, 90), { n: 2, label: 'prod: LOG_LEVEL=info' }),
          app: blk(...xy(120, 0), { w: 3, d: 2.4, h: 20, color: 'blue', label: 'same app image', icon: 'code' }),
          read: card(300, -100, 'app code', ['import os', 'level = os.environ.get("LOG_LEVEL",', '                        "info")'], { tone: 'paper' }),
        },
        links: { a: ln('dev', 'app'), b: ln('prod', 'app') },
      }, { hud: [['Builds', 1], ['Environments', 2]], events: [par(pk('a', 'LOG_LEVEL=debug', { c: 'message' }), pk('b', 'LOG_LEVEL=info', { c: 'message' }))] }),
      S('Validate settings at startup', 'VALIDATE', 'A typed settings class reads variables, converts types and fails fast if something required is missing. Crashing at startup with "DATABASE_URL is missing" beats failing an hour later on the first request.', {
        ents: {
          dev: null, prod: null, read: null,
          app: blk(...xy(140, 0), { w: 3, d: 2.4, h: 20, color: 'green', label: 'app starts', icon: 'check' }),
          cfg: card(-160, 0, 'pydantic-settings', ['class Settings(BaseSettings):', '    database_url: str', '    model_name: str = "small-v1"', '    max_tokens: int = 512', '', 'settings = Settings()  # reads env'], { tone: 'violet' }),
        },
        links: { a: ln('cfg', 'app', { label: 'typed, checked' }) },
      }, { hud: [['Missing vars', 0, 'good'], ['Types checked', 3, 'good']] }),
      S('.env for local, secret stores for production', 'SECRETS', 'Locally, a `.env` file listed in `.gitignore` holds your values, and a committed `.env.example` documents which variables exist. In production, values come from the platform or a secrets manager and are injected as environment variables or mounted files.', {
        ents: {
          cfg: null, app: null,
          env: doc(...xy(-200, -60), { label: '.env (ignored by git)', color: 'yellow' }),
          ex: doc(...xy(-200, 80), { label: '.env.example (committed)', color: 'green', mark: 'ok' }),
          vault: lock(...xy(80, -100), { label: 'secrets manager' }),
          prod2: srv(...xy(160, 40), { n: 2, label: 'production app', icon: 'server' }),
        },
        links: { v: ln('vault', 'prod2', { label: 'inject at deploy', style: 'dashed' }) },
      }, { hud: [['Secrets in Git', 0, 'good']], events: [pk('v', 'API_KEY', { c: 'user' })] }),
    ],
    examples: [
      'Switching between a cheap model in development and a stronger one in production by changing `MODEL_NAME` only.',
      'Setting `OTEL_EXPORTER_OTLP_ENDPOINT` so the same code sends traces to a local collector or a hosted backend.',
      'Passing `--env-file .env` to `docker run` during local testing.',
    ],
    code: { lang: 'python', title: 'settings with pydantic-settings', src: `
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="BOT_")
    api_key: SecretStr                    # BOT_API_KEY, required
    model_name: str = "small-v1"          # BOT_MODEL_NAME
    request_timeout_s: float = Field(30, gt=0)

settings = Settings()        # raises ValidationError if BOT_API_KEY is missing
print(settings.api_key)      # prints '**********', not the secret`, caption: '`SecretStr` keeps the value out of logs and error messages; call `.get_secret_value()` only where the key is used.' },
    details: [
      'Environment variables are always strings; parse numbers and booleans explicitly or let a settings library do it.',
      'Environment variables can be read by anything running as the same user and sometimes appear in crash dumps, so very sensitive deployments mount secrets as files instead.',
      'Keep defaults safe: a missing setting should fail loudly or fall back to the most restrictive option.',
      'The Twelve-Factor App methodology popularised strict separation of config from code.',
    ],
    myths: [
      ['"A .env file is a secure secret store."', 'It is a plain text file for local convenience. Production secrets belong in a managed secret store with access control and rotation.'],
      ['"Config files and environment variables are opposites."', 'Many apps layer them: defaults in code, a config file for structure and environment variables to override per deployment.'],
    ],
    recap: ['Settings that vary between environments live outside the code.', 'Read and validate them once, at startup.', 'Never commit secrets; use .env locally and a secret store in production.'],
    quiz: [
      Q('Which file should be committed to Git?', ['.env with real keys', '.env.example listing variable names with dummy values', 'Both', 'Neither'], 1, 'The example file documents what the app needs without exposing secrets. The real `.env` stays in `.gitignore`.'),
      Q('Why validate configuration at startup?', ['It makes the app faster', 'Missing or malformed settings fail immediately with a clear message', 'Environment variables expire', 'It encrypts the values'], 1, 'Failing fast at startup surfaces deployment mistakes before users hit them, and the error names the exact setting.'),
    ],
    refs: ['twelve-factor-config', 'py-os', 'pydantic-settings'],
  },
  {
    id: 'p1-2-debugging-and-error-handling', minutes: 14, level: 'Beginner',
    summary: 'A repeatable method for finding why code misbehaves: reproduce, isolate, inspect state, fix and add a test.',
    keywords: ['debugging', 'breakpoint', 'pdb', 'debugger', 'reproduce', 'bisect', 'stack trace', 'root cause'],
    goals: ['Reproduce a bug reliably', 'Narrow it down by halving the search space', 'Inspect state with a debugger', 'Prevent the bug from returning'],
    what: '**Debugging** is the process of finding the cause of incorrect behaviour and fixing it. **Error handling** is the code that decides what happens when something fails. Good debugging is a method, not luck: reproduce the problem, shrink it, observe the program\'s actual state and test a hypothesis.',
    why: 'AI systems fail in confusing ways: a pipeline silently drops documents, a prompt builder sends an empty context, a model call works locally and fails in production. Guessing wastes hours. A systematic approach finds the root cause and adds a test so the same bug cannot come back unnoticed.',
    analogy: 'Debugging is detective work. You do not arrest the first suspect; you collect evidence, rule people out and confirm the story before closing the case.',
    steps: [
      S('Reproduce it on demand', 'REPRODUCE', 'Start by making the bug happen reliably with the smallest input you can find. Here a user reports empty answers. Re-running their exact question locally reproduces it every time, which means you can now test fixes.', {
        ents: {
          rep: card(-200, 0, 'bug report', ['"The bot answers with', ' nothing for some questions"'], { tone: 'amber' }),
          app: srv(...xy(60, 0), { n: 2, label: 'local run', icon: 'server' }),
          out: card(280, 0, 'output', [{ t: 'answer: ""', c: 'r', b: true }], { tone: 'red' }),
        },
        links: { r: ln('rep', 'app', { label: 'same question' }), o: ln('app', 'out') },
      }, { hud: [['Reproduced', 'yes', 'good']], events: [pk('r', 'question', { c: 'request' }), pk('o', '""', { c: 'attack' })] }),
      S('Halve the search space', 'ISOLATE', 'The pipeline has four stages. Check the data between stages instead of reading all the code. Retrieval returns 3 chunks, but the prompt builder receives 0. The bug lives between those two points.', {
        ents: {
          rep: null, app: null, out: null,
          s1: blk(...xy(-270, 0), { w: 2.2, d: 1.8, h: 14, color: 'green', label: 'parse', sub: 'ok', icon: 'check' }),
          s2: blk(...xy(-90, 0), { w: 2.2, d: 1.8, h: 14, color: 'green', label: 'retrieve', sub: '3 chunks', icon: 'search' }),
          s3: blk(...xy(90, 0), { w: 2.2, d: 1.8, h: 14, color: 'red', label: 'build prompt', sub: '0 chunks', icon: 'bug' }),
          s4: blk(...xy(270, 0), { w: 2.2, d: 1.8, h: 14, color: 'slab', label: 'call model', icon: 'brain' }),
        },
        links: { a: ln('s1', 's2'), b: ln('s2', 's3'), c: ln('s3', 's4') },
      }, { hud: [['Stages checked', 3], ['Suspect', 'build prompt', 'bad']], events: [pk('a', 'query', { c: 'request', quick: true }), pk('b', '3 chunks', { c: 'request', lost: 0 })] }),
      S('Inspect the real state', 'INSPECT', 'Put `breakpoint()` at the start of `build_prompt` and run again. The debugger stops there, and you can print variables. `chunks` holds three dicts, but the code reads `c["content"]` while the retriever uses the key `"text"`, so every chunk is skipped.', {
        ents: {
          s1: null, s4: null,
          dbg: card(140, -20, '(Pdb)', ['(Pdb) p len(chunks)', '3', '(Pdb) p chunks[0].keys()', "dict_keys(['id', 'text', 'score'])", { t: "(Pdb) p chunks[0].get('content')", c: 'r' }, { t: 'None', c: 'r', b: true }], { tone: 'paper' }),
          s2: null,
          s3: blk(...xy(-180, 40), { w: 2.2, d: 1.8, h: 14, color: 'red', label: 'build prompt', sub: 'paused here', icon: 'bug' }),
        },
        links: { d: ln('s3', 'dbg', { style: 'dashed', label: 'breakpoint()' }) },
      }, { hud: [['Hypothesis', 'wrong key', 'warn']] }),
      S('Fix the cause, not the symptom', 'FIX', 'Change the key to `"text"` and, better, make the code fail loudly if a chunk has no text instead of skipping it. Then add a unit test with a chunk in the retriever\'s real format.', {
        ents: {
          dbg: null,
          s3: blk(...xy(-180, 40), { w: 2.2, d: 1.8, h: 14, color: 'green', label: 'build prompt', sub: 'fixed', icon: 'check' }),
          fix: card(130, -10, 'diff', [{ t: '- body = c.get("content", "")', c: 'r' }, { t: '+ body = c["text"]   # KeyError if missing', c: 'g' }, '', { t: '+ def test_build_prompt_uses_text():', c: 'g' }, { t: '+     assert "refund" in build_prompt(...)', c: 'g' }], { tone: 'paper' }),
        },
        links: { d: null, f: ln('s3', 'fix', { style: 'dashed' }) },
      }, { hud: [['Tests added', 1, 'good'], ['Silent skips', 0, 'good']] }),
      S('When it only fails in production', 'PRODUCTION', 'If you cannot attach a debugger, the evidence has to come from logs, traces and error reports. Record request IDs, inputs (with sensitive data removed) and stage outputs, so a production failure can be replayed locally.', {
        ents: {
          s3: null, fix: null,
          prod: srv(...xy(-200, 0), { n: 3, label: 'production', icon: 'server' }),
          logs: card(60, -80, 'structured log', ['request_id=7c1e stage=retrieve n=3', 'request_id=7c1e stage=prompt n=0', 'request_id=7c1e error="empty context"'], { tone: 'paper' }),
          local: laptop(...xy(200, 80), { label: 'replay locally', icon: 'terminal' }),
        },
        links: { l: ln('prod', 'logs'), r: ln('logs', 'local', { label: 'request 7c1e' }) },
      }, { hud: [['Evidence', 'logs + traces']], events: [pk('l', 'events', { c: 'message' }), pk('r', 'inputs', { c: 'request' })] }),
    ],
    examples: [
      'Using `git bisect` to find the commit where evaluation accuracy dropped.',
      'Running a failing test under `pytest --pdb` so the debugger opens at the failure.',
      'Adding a request ID to every log line so one user\'s problem can be traced across services.',
    ],
    code: { lang: 'python', title: 'debugger and assertions', src: `
def build_prompt(question: str, chunks: list[dict]) -> str:
    assert chunks, "retriever returned no chunks"      # fail loudly in dev
    breakpoint()            # pauses here when run normally; PYTHONBREAKPOINT=0 disables
    context = "\\n".join(c["text"] for c in chunks)
    return f"{context}\\n\\nQ: {question}"

# In the (Pdb) prompt:
#   p chunks[0]      print a value
#   n                run the next line
#   s                step into a call
#   c                continue until the next breakpoint
#   q                quit`, caption: 'Editors such as VS Code and PyCharm give the same features with a graphical interface.' },
    details: [
      'Change one thing at a time; changing several makes it impossible to know which change mattered.',
      'Assertions document assumptions during development, but they can be disabled with `python -O`, so do not use them for input validation.',
      'Rubber-duck debugging (explaining the code line by line, even to an object) surfaces wrong assumptions surprisingly often.',
      'For nondeterministic model outputs, fix the random seed or use temperature 0 while debugging the surrounding code.',
    ],
    myths: [
      ['"Adding try/except fixes the bug."', 'Catching an error hides the symptom. Find out why it happens; only handle errors you expect and can recover from.'],
      ['"print statements are unprofessional."', 'Quick prints are fine for exploration. Remove them afterwards, and use logging for anything that should stay.'],
    ],
    recap: ['Reproduce, isolate, inspect, fix, then add a test.', 'Bisect stages or commits to halve the search space.', 'In production, logs and traces are your debugger.'],
    quiz: [
      Q('What is the first step when a bug is reported?', ['Rewrite the module', 'Reproduce it reliably with a small input', 'Add try/except around the code', 'Upgrade all dependencies'], 1, 'Without a reliable reproduction you cannot tell whether a change fixed anything.'),
      Q('A four-stage pipeline gives a wrong result. What is an efficient way to locate the problem?', ['Read every line of all four stages', 'Check the data between stages to find where it first goes wrong', 'Restart the server', 'Increase the timeout'], 1, 'Checking intermediate outputs halves the search space each time, quickly pointing to the first stage that produces bad data.'),
    ],
    refs: ['py-pdb', 'py-errors'],
  },
  {
    id: 'p1-2-logging', minutes: 12, level: 'Beginner',
    summary: 'Record what your application does, at the right level of detail, in a form you can search when something goes wrong.',
    keywords: ['logging', 'log level', 'structured logging', 'JSON logs', 'handler', 'logger', 'request id', 'PII'],
    goals: ['Use Python\'s logging module', 'Choose the right log level', 'Write structured, searchable logs', 'Avoid logging secrets and personal data'],
    what: '**Logging** is writing timestamped records of events while a program runs: a request arrived, a model call took 1.4 seconds, a retry happened, an error occurred. Python\'s `logging` module routes these records through **loggers**, filters them by **level** and sends them to **handlers** such as the console or a file.',
    why: 'Once an AI service is deployed you cannot watch it with a debugger. Logs are the record of what happened: which prompt version was used, how long retrieval took, why a tool call failed. Without them, production incidents become guesswork.',
    analogy: 'Logs are a ship\'s logbook. The captain does not write every wave, but notes course changes, weather warnings and incidents with times, so anyone can reconstruct the voyage later.',
    steps: [
      S('Levels filter the noise', 'LEVELS', 'Each record has a level: DEBUG for detailed diagnostics, INFO for normal milestones, WARNING for something unexpected but handled, ERROR for a failed operation, CRITICAL for the whole service in trouble. The configured level hides everything below it.', {
        ents: {
          lv: bars(-150, 0, [{ l: 'DEBUG', v: 1, c: 's' }, { l: 'INFO', v: 2, c: 'b' }, { l: 'WARN', v: 3, c: 'y' }, { l: 'ERROR', v: 4, c: 'o' }, { l: 'CRIT', v: 5, c: 'r' }], { title: 'severity', bw: 34 }),
          cfg: card(170, 0, 'production setting', ['level = INFO', 'DEBUG records: dropped', 'INFO and above: kept'], { tone: 'paper' }),
        },
      }, { hud: [['Level', 'INFO']] }),
      S('Logger, handler, destination', 'PIPELINE', 'Code calls `log.info(...)` on a named logger such as `app.retrieval`. The record passes the level check, gets formatted, and handlers send it to stdout, where a container platform collects it into a central log store.', {
        ents: {
          lv: null, cfg: null,
          code: card(-260, 0, 'app/retrieval.py', ['log = logging.getLogger(__name__)', 'log.info("retrieved", extra={...})'], { tone: 'paper' }),
          lg: blk(...xy(-40, 0), { w: 2.4, d: 2, h: 16, color: 'blue', label: 'logger', icon: 'flag' }),
          hd: blk(...xy(120, 0), { w: 2.4, d: 2, h: 16, color: 'purple', label: 'handler + format', icon: 'gear' }),
          store: db(...xy(290, 0), { label: 'log store', icon: 'search' }),
        },
        links: { a: ln('code', 'lg'), b: ln('lg', 'hd'), c: ln('hd', 'store', { label: 'stdout' }) },
        flows: [{ route: ['a', 'b', 'c'], kind: 'message', rate: 0.9 }],
      }, { hud: [['Records/s', 40]] }),
      S('Structured logs are searchable', 'STRUCTURE', 'A sentence like "retrieved 3 docs in 120ms" is hard to query. A JSON record with fields (`request_id`, `stage`, `n_docs`, `latency_ms`) can be filtered and graphed: "show requests where n_docs is 0".', {
        ents: {
          code: null, lg: null, hd: null, store: null,
          bad: card(-170, 0, 'plain text', ['2026-12-09 10:41:07 INFO', 'retrieved 3 docs in 120ms', 'for user 8812'], { tone: 'amber' }),
          good: card(170, 0, 'structured (JSON)', ['{"ts": "2026-12-09T10:41:07Z",', ' "level": "INFO",', ' "event": "retrieved",', ' "request_id": "7c1e",', ' "n_docs": 3,', ' "latency_ms": 120}'], { tone: 'green' }),
        },
      }, { hud: [['Query', 'n_docs = 0'], ['Matches', 14, 'warn']] }),
      S('Correlate with a request ID', 'TRACE', 'Generate an ID when a request arrives and attach it to every log line, including those from other services. Then one search returns the full story of a single user request across the API, retriever and model gateway.', {
        ents: {
          bad: null, good: null,
          api: srv(...xy(-230, 0), { n: 2, label: 'API', tag: { t: 'id 7c1e', c: 'y' } }),
          ret: srv(...xy(0, -60), { n: 2, label: 'retriever', tag: { t: 'id 7c1e', c: 'y' } }),
          gw: srv(...xy(0, 80), { n: 2, label: 'model gateway', tag: { t: 'id 7c1e', c: 'y' } }),
          store: db(...xy(230, 0), { label: 'search: 7c1e', icon: 'search' }),
        },
        links: { a: ln('api', 'ret'), b: ln('api', 'gw'), c: ln('ret', 'store', { style: 'dashed' }), d: ln('gw', 'store', { style: 'dashed' }) },
      }, { hud: [['Lines for 7c1e', 9]], events: [par(pk('a', '7c1e', { c: 'message' }), pk('b', '7c1e', { c: 'message' }))] }),
      S('Never log secrets or personal data', 'PRIVACY', 'Logs are copied, retained and read by many people. Do not log API keys, passwords, full prompts containing personal data or model outputs with private information. Redact or hash sensitive fields before they reach the logger.', {
        ents: {
          api: null, ret: null, gw: null, store: null,
          raw: card(-170, 0, 'never', [{ t: 'Authorization: Bearer sk-live...', c: 'r' }, { t: 'prompt: "My card is 4111 ..."', c: 'r' }], { tone: 'red' }),
          red: card(170, 0, 'instead', [{ t: 'auth: present', c: 'g' }, { t: 'prompt_chars: 812', c: 'g' }, { t: 'prompt_sha256: 9b1e...', c: 'g' }], { tone: 'green' }),
        },
        links: { r: ln('raw', 'red', { label: 'redact' }) },
      }, { hud: [['Secrets logged', 0, 'good']] }),
    ],
    examples: [
      'Logging the prompt template version, model name, token counts and latency for every LLM call.',
      'Logging retries at WARNING and final failures at ERROR with the provider\'s status code.',
      'Raising the level to DEBUG for one module (`app.retrieval`) while investigating, without flooding the rest of the logs.',
    ],
    code: { lang: 'python', title: 'logging setup', src: `
import logging, json, sys, time

class JsonFormatter(logging.Formatter):
    def format(self, record):
        data = {"ts": self.formatTime(record), "level": record.levelname,
                "logger": record.name, "msg": record.getMessage()}
        data.update(getattr(record, "fields", {}))
        return json.dumps(data)

handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(JsonFormatter())
logging.basicConfig(level=logging.INFO, handlers=[handler])
log = logging.getLogger("app.llm")

t0 = time.perf_counter()
# ... call the model ...
log.info("llm_call", extra={"fields": {"request_id": "7c1e", "model": "small-v1",
         "latency_ms": round((time.perf_counter() - t0) * 1000)}})`, caption: 'Use `logging.getLogger(__name__)` in each module so records carry the module name.' },
    details: [
      'Use `log.exception("msg")` inside an `except` block to include the full traceback.',
      'Pass values as arguments (`log.info("took %s ms", ms)`) so formatting is skipped when the level is disabled.',
      'Containers should log to stdout and stderr; the platform handles collection and rotation.',
      'Logs, metrics and traces complement each other; OpenTelemetry standardises how all three are produced.',
    ],
    myths: [
      ['"More logs are always better."', 'Excess logging costs money, hides important lines and can leak data. Log events that help you answer real questions.'],
      ['"print() is the same as logging."', 'print has no levels, no module names, no routing and no structure, and it cannot be switched off per component.'],
    ],
    recap: ['Levels separate diagnostics from problems.', 'Structured fields and request IDs make logs searchable.', 'Never write secrets or personal data to logs.'],
    quiz: [
      Q('A retry succeeded after a timeout. Which level fits best?', ['DEBUG', 'WARNING', 'ERROR', 'CRITICAL'], 1, 'Something unexpected happened but was handled. WARNING records it without signalling a failed operation.'),
      Q('Why attach a request ID to every log line?', ['To compress logs', 'To find all records for one request across services', 'To encrypt log messages', 'Log stores require it'], 1, 'A shared ID lets you filter the logs of many services down to the complete story of a single request.'),
    ],
    refs: ['py-logging', 'py-logging-cookbook', 'opentelemetry'],
  },
  {
    id: 'p1-2-unit-testing-and-integration-testing', minutes: 15, level: 'Beginner',
    summary: 'Unit tests check small pieces in isolation; integration tests check that pieces work together. Both run automatically on every change.',
    keywords: ['unit test', 'integration test', 'pytest', 'assert', 'fixture', 'mock', 'test pyramid', 'regression'],
    goals: ['Write a pytest unit test', 'Replace slow dependencies with mocks', 'Explain what an integration test adds', 'Balance the test pyramid'],
    what: 'A **unit test** runs one function or class with controlled inputs and checks its output, with no network or database. An **integration test** runs several real components together, for example your API with a real database, to check that they cooperate. In Python, `pytest` runs both.',
    why: 'AI code mixes deterministic logic (parsing, prompt building, ranking) with unpredictable services (models, APIs). Tests on the deterministic parts catch regressions in seconds, and integration tests catch broken wiring before users do. Without tests, every refactor is a gamble.',
    analogy: 'Unit tests check each part of a car on a bench: the brakes, the lights, the engine. Integration tests take the assembled car for a drive around the block.',
    steps: [
      S('A unit test is a tiny experiment', 'UNIT', 'Call the function with known input and assert the expected result. `pytest` finds files named `test_*.py`, runs every `test_` function and reports which assertions fail.', {
        ents: {
          t: card(-170, 0, 'test_prompts.py', ['def test_build_prompt_includes_question():', '    p = build_prompt("Due date?", ["30 days"])', '    assert "Due date?" in p', '    assert "30 days" in p'], { tone: 'paper' }),
          f: blk(...xy(170, 0), { w: 3, d: 2.4, h: 18, color: 'blue', label: 'build_prompt()', icon: 'code' }),
        },
        links: { c: ln('t', 'f') },
      }, { hud: [['Passed', 0], ['Failed', 0]], events: [pk('c', 'inputs', { c: 'request' }), pk('c', 'prompt', { c: 'response', back: true }), pulse('t', 'ok')] }),
      S('Run the whole suite in seconds', 'RUN', 'Unit tests are fast because they touch no network or disk. Hundreds run in a few seconds, so you can run them on every save and in CI on every push.', {
        ents: {
          t: null, f: null,
          suite: bars(-100, 0, [{ l: 'prompts', v: 24, c: 'g' }, { l: 'parsing', v: 31, c: 'g' }, { l: 'ranking', v: 18, c: 'g' }, { l: 'tools', v: 12, c: 'r', hl: true }], { title: 'tests per module' }),
          out: card(200, 0, 'pytest', [{ t: '84 passed, 1 failed in 1.9s', b: true }, { t: 'FAILED test_tools.py::test_args', c: 'r' }], { tone: 'paper' }),
        },
      }, { hud: [['Passed', 84, 'good'], ['Failed', 1, 'bad'], ['Time', '1.9 s']] }),
      S('Mocks replace slow or random parts', 'MOCK', 'To unit test code that calls a model, replace the client with a fake that returns a fixed reply. The test now checks your parsing and error handling deterministically, without cost or network.', {
        ents: {
          suite: null, out: null,
          code: blk(...xy(-150, 0), { w: 3, d: 2.4, h: 18, color: 'blue', label: 'answer_question()', icon: 'code' }),
          real: cld(...xy(130, -90), { label: 'real model API', icon: 'cloud', dim: true }),
          fake: blk(...xy(150, 70), { w: 2.4, d: 2, h: 14, color: 'green', label: 'FakeClient', icon: 'robot' }),
        },
        links: { r: ln('code', 'real', { style: 'off' }), f: ln('code', 'fake') },
      }, { hud: [['Network calls', 0, 'good'], ['Deterministic', 'yes', 'good']], events: [pk('f', 'prompt', { c: 'request' }), pk('f', '{"answer": "42"}', { c: 'response', back: true })] }),
      S('Integration tests use the real parts', 'INTEGRATION', 'An integration test starts the API with a real test database (often in Docker), sends an HTTP request and checks the response and the stored row. It is slower, but it catches mistakes that mocks hide: wrong SQL, mismatched schemas, bad configuration.', {
        ents: {
          code: null, real: null, fake: null,
          client: blk(...xy(-250, 0), { w: 2.2, d: 2, h: 14, color: 'yellow', label: 'test client', icon: 'check' }),
          api: srv(...xy(-20, 0), { n: 2, label: 'FastAPI app', icon: 'server' }),
          dbI: db(...xy(210, 0), { label: 'Postgres (test)', icon: 'db', color: 'blue' }),
        },
        links: { a: ln('client', 'api', { label: 'POST /tickets' }), b: ln('api', 'dbI', { label: 'INSERT' }) },
      }, { hud: [['Components', 3], ['Time', '3.4 s', 'warn']], events: [pk(['a', 'b'], 'ticket', { c: 'request' }), pk(['a', 'b'], '201 Created', { c: 'response', back: true })] }),
      S('The test pyramid', 'BALANCE', 'Have many fast unit tests, fewer integration tests and only a handful of slow end-to-end tests. For LLM features, add evaluation tests on top (covered in Phase 9), because model outputs need scoring rather than exact equality.', {
        ents: {
          client: null, api: null, dbI: null,
          pyr: { type: 'stack', ...(() => { const [x, y] = xy(-30, 40); return { x, y }; })(), w: 5, d: 5, layers: ['unit (many, ms)', 'integration (some, s)', 'end-to-end (few, min)'], colors: ['green', 'blue', 'orange'], lh: 14, gap: 4 },
          ev: card(220, -60, 'for LLM features', ['+ evaluation sets', '  scored, not exact'], { tone: 'violet' }),
        },
      }, { hud: [['Unit', '~80%'], ['Integration', '~15%'], ['E2E', '~5%']] }),
    ],
    examples: [
      'Unit testing a function that extracts citations like `[3]` from model output with ten tricky strings.',
      'An integration test that indexes three documents in a real vector database container and checks that the right one is retrieved.',
      'Running tests in GitHub Actions so a pull request cannot merge while tests fail.',
    ],
    code: { lang: 'python', title: 'pytest with a fixture and a fake', src: `
import pytest
from app.qa import answer_question

class FakeClient:
    def __init__(self, reply): self.reply, self.calls = reply, []
    def complete(self, prompt):
        self.calls.append(prompt)
        return self.reply

@pytest.fixture
def client():
    return FakeClient('{"answer": "30 days"}')

def test_answer_is_parsed(client):
    assert answer_question("Due?", client) == "30 days"
    assert "Due?" in client.calls[0]

def test_bad_json_raises():
    with pytest.raises(ValueError):
        answer_question("Due?", FakeClient("not json"))`, caption: 'Passing the client in as a parameter (dependency injection) is what makes it easy to swap in a fake.' },
    details: [
      'A good test name describes the behaviour: `test_empty_context_raises` beats `test_3`.',
      'Arrange, act, assert: set up inputs, call the code once, then check results.',
      'Over-mocking makes tests pass while the real system is broken; keep some integration tests.',
      'Code coverage shows which lines ran during tests, not whether the assertions were meaningful.',
    ],
    myths: [
      ['"You cannot test code that uses LLMs."', 'You can unit test everything around the model with fakes, and evaluate the model\'s behaviour with scored evaluation sets.'],
      ['"100% coverage means no bugs."', 'Coverage only proves lines executed. Tests can run code without checking the right things.'],
    ],
    recap: ['Unit tests isolate small pieces and run in milliseconds.', 'Mocks and fakes replace slow or random dependencies.', 'Integration tests check real components together; keep the pyramid balanced.'],
    quiz: [
      Q('What makes a test a unit test rather than an integration test?', ['It uses pytest', 'It checks one piece in isolation without real external services', 'It is shorter than ten lines', 'It runs in CI'], 1, 'Unit tests isolate a single function or class, replacing networks, databases and models with fakes.'),
      Q('Why replace the model client with a fake in a unit test?', ['Fakes are more accurate', 'To make the test fast, free and deterministic', 'Real clients cannot be imported in tests', 'To test the provider\'s servers'], 1, 'A fake returns a fixed reply, so the test checks your code\'s handling every time without network delays, costs or random outputs.'),
    ],
    refs: ['pytest', 'pytest-fixtures', 'py-unittest-mock'],
  },
  {
    id: 'p1-2-code-organization-and-modular-architecture', minutes: 14, level: 'Intermediate',
    summary: 'Split a growing codebase into modules with clear responsibilities and one-way dependencies so it stays easy to change.',
    keywords: ['architecture', 'modules', 'separation of concerns', 'layers', 'dependency injection', 'interface', 'coupling', 'cohesion'],
    goals: ['Separate concerns into layers', 'Keep dependencies pointing one way', 'Hide providers behind interfaces', 'Recognise tight coupling'],
    what: '**Modular architecture** means dividing a program into parts that each have one clear responsibility and talk to each other through small, well-defined interfaces. Related code stays together (**high cohesion**) and parts know as little as possible about each other\'s internals (**low coupling**).',
    why: 'AI applications change fast: you switch model providers, replace a vector database, add a new tool. If provider calls, business rules and HTTP handling are tangled together, every change ripples through the whole codebase. With clear modules, swapping one part touches one place.',
    analogy: 'A well-organised kitchen has stations: prep, grill, pastry, dishwashing. Each station has its own tools and passes plates through a counter. You can replace the grill without retraining the pastry chef.',
    steps: [
      S('The tangled script', 'PROBLEM', 'Early prototypes often put everything in one file: the web route parses the request, builds SQL, calls the model SDK directly and formats HTML. It works, but changing the model provider now means editing request handling code too.', {
        ents: {
          mono: blk(...xy(0, 0), { w: 5, d: 4, h: 30, color: 'red', label: 'app.py (1,900 lines)', icon: 'bug' }),
          tags: card(260, -40, 'mixed together', ['HTTP parsing', 'SQL queries', 'prompt strings', 'SDK calls', 'HTML output'], { tone: 'red' }),
        },
      }, { hud: [['Files', 1], ['Responsibilities', 5, 'bad']] }),
      S('Split by responsibility', 'LAYERS', 'Give each concern its own module: `api/` handles HTTP, `services/` holds the business logic, `llm/` wraps model providers, `retrieval/` talks to the vector store, `storage/` talks to the database. Each module can be read and tested on its own.', {
        ents: {
          mono: null, tags: null,
          api: blk(...xy(-250, 0), { w: 2.4, d: 2, h: 16, color: 'yellow', label: 'api/', icon: 'globe' }),
          svc: blk(...xy(-50, 0), { w: 2.8, d: 2.4, h: 20, color: 'blue', label: 'services/', icon: 'layers' }),
          llm: blk(...xy(170, -90), { w: 2.4, d: 2, h: 16, color: 'purple', label: 'llm/', icon: 'brain' }),
          ret: blk(...xy(190, 0), { w: 2.4, d: 2, h: 16, color: 'green', label: 'retrieval/', icon: 'search' }),
          sto: blk(...xy(170, 90), { w: 2.4, d: 2, h: 16, color: 'slab', label: 'storage/', icon: 'db' }),
        },
        links: { a: ln('api', 'svc'), b: ln('svc', 'llm'), c: ln('svc', 'ret'), d: ln('svc', 'sto') },
      }, { hud: [['Modules', 5], ['Responsibilities each', 1, 'good']] }),
      S('Dependencies point one way', 'DIRECTION', 'The API layer calls services; services call adapters. Never the other way round. If `llm/` imported from `api/`, a change to a web route could break model calls. One-way arrows keep changes local.', {
        ents: { bad: card(-40, -150, 'not allowed', [{ t: 'llm/client.py: from api.routes import ...', c: 'r' }], { tone: 'red' }) },
        links: { x: ln('llm', 'api', { style: 'cut', curve: -0.25 }) },
      }, { hud: [['Cycles', 0, 'good']], events: [pk('x', 'import', { c: 'attack', lost: 0 })] }),
      S('Hide providers behind an interface', 'INTERFACE', 'Services depend on a small interface such as `ChatModel.complete(messages)`, not on a vendor SDK. Concrete adapters implement it for each provider. Switching providers, or using a fake in tests, means passing a different adapter.', {
        ents: {
          bad: null, ret: null, sto: null, api: null,
          svc: blk(...xy(-180, 0), { w: 2.8, d: 2.4, h: 20, color: 'blue', label: 'services/', icon: 'layers' }),
          llm: card(40, 0, 'interface', ['class ChatModel(Protocol):', '    def complete(self, msgs) -> str'], { tone: 'violet' }),
          p1: cld(...xy(250, -90), { label: 'provider A adapter' }),
          p2: cld(...xy(270, 20), { label: 'provider B adapter' }),
          p3: blk(...xy(250, 120), { w: 2.2, d: 1.8, h: 12, color: 'green', label: 'FakeModel (tests)', icon: 'check' }),
        },
        links: { x: null, a: null, c: null, d: null, b: ln('svc', 'llm'), i1: ln('p1', 'llm', { style: 'dashed' }), i2: ln('p2', 'llm', { style: 'dashed' }), i3: ln('p3', 'llm', { style: 'dashed' }) },
      }, { hud: [['Providers', 2], ['Service changes to switch', 0, 'good']] }),
      S('Wire it together at the edge', 'COMPOSE', 'One place, usually the app\'s startup code, reads configuration and builds the concrete objects: which model adapter, which vector store, which database. Everything else receives them as parameters. This is dependency injection without any framework.', {
        ents: {
          main: card(-200, 0, 'main.py', ['settings = Settings()', 'model = ProviderA(settings.key)', 'store = VectorStore(settings.url)', 'qa = QAService(model, store)', 'app = create_api(qa)'], { tone: 'green' }),
          llm: null, p1: null, p2: null, p3: null,
          svc: blk(...xy(140, 0), { w: 3, d: 2.4, h: 20, color: 'blue', label: 'QAService(model, store)', icon: 'layers' }),
        },
        links: { b: null, w: ln('main', 'svc', { label: 'inject' }) },
      }, { hud: [['Config read in', '1 place', 'good']] }),
    ],
    examples: [
      'A support bot with `routes.py`, `qa_service.py`, `llm/openai_adapter.py`, `llm/local_adapter.py` and `retrieval/pgvector_store.py`.',
      'Swapping the production vector database without touching any service code, because services use a `VectorStore` protocol.',
      'Running the full test suite against `FakeModel` and `InMemoryStore` in under ten seconds.',
    ],
    code: { lang: 'python', title: 'interface plus injection', src: `
from typing import Protocol

class ChatModel(Protocol):
    def complete(self, messages: list[dict]) -> str: ...

class Retriever(Protocol):
    def search(self, query: str, k: int) -> list[str]: ...

class QAService:
    def __init__(self, model: ChatModel, retriever: Retriever):
        self.model, self.retriever = model, retriever

    def answer(self, question: str) -> str:
        ctx = "\\n".join(self.retriever.search(question, k=4))
        msgs = [{"role": "system", "content": "Answer from the context."},
                {"role": "user", "content": f"{ctx}\\n\\n{question}"}]
        return self.model.complete(msgs)`, caption: '`Protocol` describes the shape an object must have; any class with matching methods fits, no inheritance needed.' },
    details: [
      'Start simple. Split a module when it has two reasons to change, not in advance of any need.',
      'Keep framework objects (request, response) at the edges; pass plain data or domain objects inward.',
      'Tools like `import-linter` can enforce allowed import directions in CI.',
      'Shared utility modules called `utils.py` tend to grow without limit; name modules after what they do.',
    ],
    myths: [
      ['"Good architecture means many layers and patterns."', 'Good architecture means changes stay local. Extra layers that do not isolate anything only add reading time.'],
      ['"Microservices are the way to be modular."', 'A single deployable app with clean modules is usually easier to run. Split into services for scaling or team reasons, not for tidiness.'],
    ],
    recap: ['Each module has one responsibility.', 'Dependencies point one way, from edges to core to adapters.', 'Hide vendors behind interfaces and inject concrete objects at startup.'],
    quiz: [
      Q('Your service calls a vendor SDK directly in 40 places. What change makes switching vendors easiest?', ['Rename the SDK import', 'Introduce one adapter behind a small interface and use it everywhere', 'Add comments explaining each call', 'Copy the SDK into the repository'], 1, 'An adapter behind an interface concentrates vendor-specific code in one module. Switching vendors then means writing one new adapter.'),
      Q('Which import direction should be avoided?', ['api imports services', 'services import an interface', 'llm adapters import api routes', 'main imports adapters to wire them'], 2, 'Low-level adapters should not depend on the web layer. That creates coupling in the wrong direction and often import cycles.'),
    ],
    refs: ['py-typing', 'py-modules'],
  },
  {
    id: 'p1-2-dependency-and-package-management', minutes: 13, level: 'Intermediate',
    summary: 'Understand version numbers, transitive dependencies and safe updates, and package your own code so others can install it.',
    keywords: ['semantic versioning', 'transitive dependency', 'dependency tree', 'wheel', 'PyPI', 'vulnerability scanning', 'Dependabot', 'pip-audit'],
    goals: ['Read a semantic version', 'See the dependency tree behind one install', 'Update dependencies safely', 'Scan dependencies for known vulnerabilities'],
    what: '**Dependency management** covers choosing libraries, constraining their versions, updating them and checking them for problems. **Package management** is the machinery that downloads, builds and installs packages, and also lets you publish your own code as a package (a **wheel** on PyPI or a private index).',
    why: 'An AI app with five direct dependencies often installs a hundred packages. Any of them can introduce a breaking change or a security flaw. Version constraints, lock files, automated update pull requests and vulnerability scans turn that risk into routine maintenance.',
    analogy: 'Your project is a restaurant buying from suppliers, who buy from their own suppliers. You need to know which farm each ingredient came from, when a supplier changes a recipe and when an ingredient is recalled.',
    steps: [
      S('Semantic versions carry a promise', 'VERSIONS', 'Many libraries follow semantic versioning: MAJOR.MINOR.PATCH. A patch release fixes bugs, a minor release adds features compatibly, a major release may break your code. `httpx>=0.27,<1` says "any compatible release before 1.0".', {
        ents: { v: toks(0, -20, [{ t: '2', sub: 'MAJOR: breaking', c: 'r' }, { t: '.' }, { t: '6', sub: 'MINOR: new features', c: 'y' }, { t: '.' }, { t: '3', sub: 'PATCH: fixes', c: 'g' }], { title: 'version 2.6.3', fs: 16 }) },
      }, { hud: [['Safe to auto-update', 'patch']], callout: { kind: 'warn', text: 'Versioning is a promise, not a guarantee. Projects below 1.0 often break compatibility in minor releases.' } }),
      S('One install, many packages', 'TREE', 'Installing `fastapi` also installs what FastAPI needs, and what those need. These **transitive** dependencies are code you run but never chose. `uv tree` or `pipdeptree` shows the whole tree.', {
        ents: {
          v: null,
          app: blk(...xy(-260, 0), { w: 2.4, d: 2, h: 16, color: 'yellow', label: 'your app', icon: 'code' }),
          fa: blk(...xy(-70, -60), { w: 2, d: 1.8, h: 12, color: 'blue', label: 'fastapi' }),
          px: blk(...xy(-70, 70), { w: 2, d: 1.8, h: 12, color: 'blue', label: 'httpx' }),
          st: blk(...xy(110, -120), { w: 1.8, d: 1.6, h: 10, color: 'slab', label: 'starlette' }),
          pd: blk(...xy(120, -20), { w: 1.8, d: 1.6, h: 10, color: 'slab', label: 'pydantic' }),
          an: blk(...xy(120, 80), { w: 1.8, d: 1.6, h: 10, color: 'slab', label: 'anyio' }),
          pc: blk(...xy(290, -20), { w: 1.8, d: 1.6, h: 10, color: 'slab', label: 'pydantic-core' }),
        },
        links: { a: ln('app', 'fa'), b: ln('app', 'px'), c: ln('fa', 'st'), d: ln('fa', 'pd'), e: ln('px', 'an'), f: ln('st', 'an', { style: 'dashed' }), g: ln('pd', 'pc') },
      }, { hud: [['Direct', 2], ['Transitive', 5, 'warn']] }),
      S('Scan for known vulnerabilities', 'SECURITY', 'Public advisory databases list package versions with known flaws. `pip-audit` or GitHub\'s Dependabot alerts compare your lock file against them. Here one transitive package has an advisory, so it needs an upgrade.', {
        ents: {
          an: blk(...xy(120, 80), { w: 1.8, d: 1.6, h: 10, color: 'red', label: 'anyio', tag: { t: 'advisory', c: 'r' } }),
          scan: card(-150, 140, 'pip-audit', ['Found 1 known vulnerability', { t: 'anyio  <fixed in newer release>', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Advisories', 1, 'bad']], events: [pulse('an', 'attack')] }),
      S('Update in small, tested steps', 'UPDATE', 'A bot such as Dependabot opens a pull request that bumps one package. CI runs the tests and evaluations. If they pass, merge; if not, the failure points at exactly one change. Regular small updates beat a painful yearly upgrade.', {
        ents: {
          scan: null, app: null, fa: null, px: null, st: null, pd: null, pc: null,
          an: null,
          bot: bot(...xy(-230, 0), { label: 'update bot', icon: 'robot' }),
          pr: card(0, -40, 'PR: bump anyio', ['lock file: 1 line changed', 'tests: passed', 'evals: no regression'], { tone: 'green' }),
          main: srv(...xy(230, 20), { n: 2, label: 'main branch', icon: 'server' }),
        },
        links: { o: ln('bot', 'pr', { label: 'opens' }), m: ln('pr', 'main', { label: 'merge' }) },
      }, { hud: [['Advisories', 0, 'good'], ['Changes per PR', 1]], events: [pk('o', 'bump', { c: 'message' }), pulse('pr', 'ok'), pk('m', 'merged', { c: 'response' })] }),
      S('Publish your own package', 'PACKAGE', 'Shared code, such as an internal LLM client used by several services, can be packaged. `pyproject.toml` describes it, a build backend produces a wheel (`.whl`), and you publish it to PyPI or a private index so other projects depend on a version instead of copying files.', {
        ents: {
          bot: null, pr: null, main: null,
          src: card(-230, 0, 'pyproject.toml', ['[project]', 'name = "acme-llm-client"', 'version = "1.4.0"', '[build-system]', 'requires = ["hatchling"]'], { tone: 'paper' }),
          whl: blk(...xy(0, 0), { w: 2.4, d: 2, h: 14, color: 'yellow', label: 'acme_llm_client-1.4.0.whl', icon: 'file' }),
          idx: db(...xy(220, -30), { label: 'private index', icon: 'db' }),
          s1: srv(...xy(330, 70), { n: 2, label: 'service A' }),
        },
        links: { b: ln('src', 'whl', { label: 'build' }), p: ln('whl', 'idx', { label: 'publish' }), i: ln('idx', 's1', { label: 'install' }) },
      }, { hud: [['Copies of code', 1, 'good']], events: [pk('b', 'uv build', { c: 'message' }), pk('p', 'upload', { c: 'request' }), pk('i', '1.4.0', { c: 'response' })] }),
    ],
    examples: [
      'Pinning a major version of an LLM SDK (`<2`) because a new major release renamed client methods.',
      'A weekly Dependabot schedule that groups patch updates into one pull request.',
      'Publishing an internal `prompt-templates` package so three services share the same versioned prompts.',
    ],
    code: { lang: 'bash', title: 'inspect, audit and update', src: `
uv tree                          # show the dependency tree from uv.lock
uv pip list --outdated           # what has newer releases?
pip-audit                        # check installed packages against advisories
uv lock --upgrade-package httpx  # upgrade one package, keep the rest pinned
uv run pytest                    # verify before committing the new lock
uv build                         # produce sdist and wheel in dist/`, caption: 'Commit lock-file changes together with the test results that justify them.' },
    details: [
      'Avoid upper bounds on every dependency in libraries you publish; they cause resolution conflicts for users. Applications pin everything through the lock file instead.',
      'Wheels are pre-built; packages with C or CUDA extensions ship different wheels per platform and Python version.',
      'Typosquatting packages imitate popular names (for example a misspelled SDK). Check names before installing.',
      'License compatibility matters when you ship software; dependency tools can list licenses too.',
    ],
    myths: [
      ['"If my code did not change, my app did not change."', 'Unpinned dependencies can change underneath you. Only a lock file freezes the full set.'],
      ['"Never update dependencies so nothing breaks."', 'Old versions accumulate known vulnerabilities and make the eventual upgrade much harder. Update regularly in small steps.'],
    ],
    recap: ['Semantic versions signal compatibility; treat them as hints.', 'Transitive dependencies are part of your attack surface.', 'Scan, update in small tested steps and package shared code properly.'],
    quiz: [
      Q('Under semantic versioning, which upgrade may break your code?', ['2.6.3 to 2.6.4', '2.6.3 to 2.7.0', '2.6.3 to 3.0.0', 'None of them'], 2, 'A major version bump signals incompatible changes. Minor and patch releases are meant to be backward compatible.'),
      Q('What is a transitive dependency?', ['A package you list in pyproject.toml', 'A package installed because one of your dependencies needs it', 'A package used only in tests', 'A package with no version'], 1, 'Transitive dependencies come in indirectly through your direct dependencies, and they are still code your application runs.'),
    ],
    refs: ['semver', 'pip-audit', 'dependabot', 'py-packaging'],
  },
];

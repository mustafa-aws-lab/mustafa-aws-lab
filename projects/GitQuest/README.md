# GitQuest

Practice a Git workflow in a browser, from creating a directory to recovering a simulated HOMEFOLIO deployment. A first release with 30 missions in 10 worlds. Every third mission is a boss challenge.

## Run

Open dist/index.html in a modern browser, or run `python3 -m http.server 8080 --directory dist` from this project and visit http://localhost:8080. No packages or account required.

Start with `pwd`, then `ls`, `mkdir cloud` and `cd cloud`. Use Get hint for the next command. Choose Sandbox to try commands separately. Progress and recent commands stay in local browser storage. Never enter credentials.

## How it works

- dist/engine.js defines missions, snapshots, staging, branch pointers and training services.
- dist/app.js draws the landscape and commit graph, renders objectives and stores checkpoints.
- dist/index.html provides responsive layout and terminal controls.
- Run `node test.cjs` from this directory to replay the 30 walkthroughs and test error handling, staging, conflict resolution and recovery.

The terminal implements a subset of Git and one folder level. Missions start from reproducible checkpoints and expect ordered commands. The lab commands simulate a teammate, CI checks, EC2, RDS and PM2. They never run shell code or contact live services. Practice remote names are fictional.

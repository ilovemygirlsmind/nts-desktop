# Development

NTS Sidekick is one Electron app for Mac and Windows. Linux isn't tested.

```
app/      The main process: the menu bar and taskbar, the window, updates
client/   What's in the window
lib/      Shared by both
scripts/  Building and releasing
```

Install the packages with `pnpm install`, using the pnpm version in `.tool-versions`.

## Running it

```
make dev
```

Changes to `client/` show up when you save. Changes to `app/` need a restart.

Before pushing, run `make formatting lint typecheck`.

## Building it

- **Mac:** `make build app` makes `bundle/mac-universal/NTS Sidekick.app`.
- **Windows:** `node scripts/build-windows.mjs` puts the installer in `bundle/`.

GitHub also builds every push. The installers are at the bottom of the run's page,
under `Actions`.

## Releasing

The Mac and Windows versions share one version number and one release. GitHub builds
both, so a release can be made from any computer:

1. Raise `version` in `package.json`, add that version to `CHANGELOG.md`, and push to
   `main`.
2. Tag it and push the tag: `git tag v<version>`, then `git push origin v<version>`.
3. GitHub puts both installers in a draft release, with the notes from the changelog.
   Try them, then press `Publish release`. That's when Windows users get the update, and
   Mac users a notification about it.

Keep all of the draft's files: without `latest.yml`, nobody on Windows gets the update,
and without the `.dmg`, nobody on a Mac hears about it.

The builds need the Firebase config for live tracklists. Set it once, from a folder that
has `firebase.config.json`:

```
gh secret set FIREBASE_CONFIG -R ilovemygirlsmind/nts-sidekick < firebase.config.json
```

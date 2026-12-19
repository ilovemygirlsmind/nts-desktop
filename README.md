<img src="./screens/icon.png" width="144" height="144" />

# NTS Desktop

[![CI/CD](https://github.com/romeovs/nts-desktop/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/romeovs/nts-desktop/actions/workflows/ci-cd.yml)

An unofficial desktop app for NTS built in Electron.

## Usage

- Click the NTS logo in the menubar to open the player.
- Use the left and right buttons on the player to navigate between channels. You
  can also use the arrow keys.
- Click the play/stop button on the live streams to play them. Spacebar works
  too.
- On the live streams click the tracklist button in to top right corner to open
  the live tracklist in the browser. (This will only work if you are an [NTS
  Supporter](https://www.nts.live/supporters)).
- Drop the link from the browser to an archive show on the menubar icon to play
  it, `.webloc` files work too.
- On the archive screen, you can scroll down to reveal the controls and
  tracklist.
- Click on a tracklist item to copy the information.
- Press `⌘Q` when the window is open.
- You can refresh the app with `⌘R`
- `ctrl + N` will open NTS Desktop
- Pressing `T` when the window is open will open the tracklist
- Pressing `C` when the window is open will open the chat window for that
  channel
- Pressing `1` or `2` when the window is open will start playing the
  corresponding channel
- Pressing `-` and `+` will control the volume of the player

<img src="./screens/rec1.gif" width="400" />
<img src="./screens/rec2.gif" width="400" />
<img src="./screens/rec3.gif" width="400" />

## Installation

Go to the [Releases Page](https://github.com/romeovs/nts-desktop/releases) and
fetch the `.dmg` file from the latest release.

Open the disk image and drag the `NTS Desktop` app to `Applications` and open
it.

The first time you open the app, it will show an erro because the app isn't
signed. I do not have a Mac Developer license.

To open the app anyway, you can:

```
System Preferences > Security & Privacy > General > Open Anyway
```

### Windows

Run `NTS-Desktop-Setup-<version>.exe`. The app isn't signed, so Windows may warn
about it: choose `More info > Run anyway`.

The app lives in the system tray. Windows 11 hides new tray icons behind the `^`
arrow: drag them onto the taskbar to keep them in view. It works as on macOS, but:

- `ctrl + alt + N` opens NTS Desktop, as `ctrl + N` is taken on Windows.
- Drag a card left or right to move between channels, or hold `shift` and
  scroll, if you have no trackpad to swipe on.
- `ctrl + R` refreshes the app and `ctrl + Q` quits it.
- The song playing is in a small strip over the tray, as the tray has no room for
  text. Click it for the tracklist, right-click it for options, and drag it
  anywhere. Over a taskbar that hides itself, it drops into the corner while the
  taskbar is away. `Show Song Strip` in the NTS icon's menu turns it on or off.
- The 1 and 2 buttons can sit below the song instead of in the tray: pick
  `Channel Buttons > Below the Song` in the NTS icon's menu. They stay when nothing
  plays, and come with the NTS logo, which works as in the Mac's menu bar: click it
  to open the app, right-click it for the menu. While a mixtape plays it shows the
  mixtape, and a right-click stops that. Scroll over it to change mixtapes.
- To play an archive show, copy its link and pick `Play Copied Show Link` from the
  right-click menu, or drop the link or a `.url` file on the window.

To build it, run `pnpm install` (with the pnpm version in `.tool-versions`) and
`node scripts/build-windows.mjs`. The installer ends up in `bundle/`.

It updates itself: a new version downloads in the background and installs when you
quit. To have it right away, click the notification about it, or pick `Restart to
Update` in the NTS icon's menu.

#### Releasing

1. Raise `version` in `package.json` and add to the changelog.
2. Run `node scripts/build-windows.mjs`.
3. Make a GitHub release tagged `v<version>` (not a draft or pre-release) with
   three files from `bundle/`: `NTS-Desktop-Setup-<version>.exe`, its `.blockmap`
   and `latest.yml`. Without `latest.yml`, nobody gets the update.

### Linux

Not tested.

## Local Development

The project is structured as follows:

```
./
  src/
    main.ts     # The electron main file
    preload.js  # A setup file for the browser context
    client/     # The electron renderer files
      main.ts
      ...
```

To start the app in developement mode, run:

```
make dev
```

You can now start editing the renderer files, changes will automatically
take effect on save.

Note that changes to the main process (`src/main.ts` and `src/preload.js`)
require a restart to take effect.

To build the application run:

```
make build app
```

The app will now be in `bundle/mac-universal/NTS Desktop.app`.

## Acknowledgement

The main idea for the app came from the excellent
[nts-desktop-app](https://github.com/tedigc/nts-desktop-app), the implementation
of which is way simpler and more elegant, but lacks some of the features I
wanted.

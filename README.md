<img src="./screens/icon.png" width="144" height="144" />

# NTS Sidekick

[NTS Radio](https://www.nts.live) in your menu bar or taskbar. Click `1` or `2` and
it plays, without a browser tab or a window in the way. The NTS logo opens the player,
with the Infinite Mixtapes and shows from the archive.

**On a Mac**

<img src="./screens/top-mac.png" width="555" alt="The song playing and the 1, 2 and NTS icons in the Mac's menu bar, with NTS 2 playing" />

The song playing can sit there too, if you're an [NTS
Supporter](https://www.nts.live/supporters).

**On Windows**

<img src="./screens/top-windows.png" width="435" alt="The 1, 2 and NTS icons in the Windows taskbar, with NTS 2 playing" />

Free and unofficial: it isn't made by NTS.

> [!IMPORTANT]
> **This is a fork of NTS Desktop. I didn't design or create the original app.**
>
> - **[NTS Desktop](https://github.com/romeovs/nts-desktop)** was designed and built
>   by **[Romeo Van Snick](https://github.com/romeovs)**. This version is built on
>   that code.
> - **[nts-desktop-app](https://github.com/tedigc/nts-desktop-app)** by
>   **[tedigc](https://github.com/tedigc)** came first, and gave Romeo the main idea.
>
> This fork adds a Windows version, the Infinite Mixtapes, and more controls in the
> menu bar. If something in it is broken, please [report it
> here](https://github.com/ilovemygirlsmind/nts-sidekick/issues), not to them.

## How to use it on Windows

**[Download the latest version](https://github.com/ilovemygirlsmind/nts-sidekick/releases/latest)**,
run `NTS-Sidekick-Setup-<version>.exe`, and NTS opens. The app isn't signed, so
Windows may warn about it: choose `More info > Run anyway`. After that it updates
itself.

NTS lives in the system tray, next to the clock. Windows hides new tray icons
behind the `^` arrow, so drag `1`, `2` and the NTS logo onto the taskbar to keep them
in view.

<img src="./screens/windows-taskbar.png" width="500" alt="The 1, 2 and NTS icons in the taskbar, with what's playing and the player above them" />

### Listen live

- Click `1` or `2` to play that channel, and click it again to stop. Right-click it
  to open the player.
- The box in the corner shows what's playing. Click it for the tracklist,
  right-click it to find the song on Spotify, YouTube or Bandcamp, or drag it
  anywhere.
- Song names and live tracklists need a login: see [Logging in](#logging-in). Without
  one, the box shows the name of the show.

### Tune the Infinite Mixtapes

Open the player and go to the third card. Scroll to turn the dial, one mixtape per
click of the wheel, and it plays once you stop. While a mixtape plays, its icon takes
the place of the NTS logo in the taskbar. Right-click it to stop.

<img src="./screens/windows-mixtapes.gif" width="400" alt="Turning the dial from Poolside to 4 to the Floor" />

<img src="./screens/windows-taskbar-mixtape.png" width="350" alt="The Poolside mixtape in the taskbar, in place of the NTS logo" />

### Play a show from the archive

Copy the link of a show on [nts.live](https://www.nts.live), right-click the NTS logo
and pick `Play Copied Show Link`. Or drag the link onto the player. Scroll down on the
show for its controls and tracklist.

<img src="./screens/windows-archive.png" width="700" alt="A show from the archive, and its tracklist" />

### Keep the buttons in the corner

Right-click the NTS logo and pick `Channel Buttons > Below the Song` to move the
buttons out of the tray. They stay when nothing plays.

<img src="./screens/windows-live.png" width="400" alt="The player showing NTS 2, above the song and the 1, 2 and NTS buttons" />

<img src="./screens/windows-buttons.png" width="520" alt="The buttons with nothing playing, with NTS 1 playing and with a mixtape playing" />

- The NTS logo opens the player, and a right-click opens the menu.
- Scroll over the logo to change mixtapes. While one plays, the logo shows it, and a
  right-click stops it.

### Shortcuts

| Press | To |
| --- | --- |
| `ctrl + alt + N` | Open or close the player, from anywhere |
| `←` `→` | Switch between channels. Dragging a card or `shift` + scroll works too |
| `space` | Play or stop |
| `1` `2` | Play or stop that channel |
| `↑` `↓` | Turn the dial on the mixtapes, or change the volume elsewhere |
| `+` `-` | Change the volume |
| `T` | Open the tracklist |
| `C` | Open the chat |
| `esc` | Close the tracklist, then the player |
| `ctrl + Q` | Quit |

## How to use it on a Mac

**[Download the latest version](https://github.com/ilovemygirlsmind/nts-sidekick/releases/latest)**:
open `NTS-Sidekick-<version>.dmg` and drag `NTS Sidekick` to `Applications`.

The app isn't signed, so macOS blocks it the first time. Open it once, close the
warning, then go to `System Settings > Privacy & Security`, scroll down and click
`Open Anyway`. You only do this once per version.

The app tells you when there's a new version. Click the notification, or pick
`Download Version ...` in the NTS icon's menu, and drag the new app over the old one.
Your settings stay.

NTS lives in the menu bar, at the top right of the screen.

<img src="./screens/mac-menubar.png" width="500" alt="The 1, 2 and NTS icons in the menu bar, with NTS 2 playing and the player below them" />

### Listen live

- Click `1` or `2` to play that channel, and click it again to stop. Right-click it
  to open the player.
- Click the NTS logo to open the player, and right-click it for the menu.
- Pick `Show Song in Menu Bar` in that menu to see what's playing next to the icons.
  Click the song for the tracklist.
- Song names and live tracklists need a login: see [Logging in](#logging-in).

### Tune the Infinite Mixtapes

Open the player and go to the third card. Scroll to turn the dial, and it plays once
you stop. The mixtape's icon joins the NTS logo in the menu bar, and stays there when
you go back to `1` or `2`, so a click brings the mixtape back. Right-click it to take
it away.

<img src="./screens/mac-mixtapes.gif" width="400" alt="Turning the dial from Poolside to Memory Lane" />

### Play a show from the archive

Drag the link of a show on [nts.live](https://www.nts.live) onto the NTS logo or the
player. `.webloc` files work too. Scroll down on the show for its controls and
tracklist, and click a track to copy it.

<img src="./screens/mac-archive.png" width="700" alt="A show from the archive, and its tracklist" />

### Shortcuts

The same as [on Windows](#shortcuts), apart from these:

| Press | To |
| --- | --- |
| `ctrl + N` | Open or close the player, from anywhere |
| `⌘R` | Refresh the app |
| `⌘Q` | Quit |

## Logging in

You don't need an account to listen. The names of songs on NTS 1 and 2, and their live
tracklists, are only for [NTS Supporters](https://www.nts.live/supporters).

If you are one, right-click the NTS logo, pick `Log in to get live tracks...`, and
fill in the email and password of your NTS account. The app tells you whether your
account can see the songs. It stays logged in, and keeps your login encrypted on your
computer.

## Installation

### Windows

See [How to use it on Windows](#how-to-use-it-on-windows). A few more details:

- `ctrl + R` refreshes the app.
- Over a taskbar that hides itself, the song drops into the corner while the taskbar
  is away. `Show Song Strip` in the NTS icon's menu turns it on or off.
- A `.url` file dropped on the window plays that show too.

To build it, run `pnpm install` (with the pnpm version in `.tool-versions`) and
`node scripts/build-windows.mjs`. The installer ends up in `bundle/`.

It updates itself: a new version downloads in the background and installs when you
quit. To have it right away, click the notification about it, or pick `Restart to
Update` in the NTS icon's menu.

#### Releasing

The Mac and Windows versions share one version number and one release. GitHub
builds both, so a release can be made from any computer:

1. Raise `version` in `package.json`, add that version to `CHANGELOG.md`, and push
   to `main`.
2. Tag it and push the tag: `git tag v<version>`, then `git push origin v<version>`.
3. GitHub builds both installers and puts them in a draft release, with the notes
   from the changelog. Try them, then press `Publish release`. That's when Windows
   users get the update, and Mac users a notification about it.

Keep all of the draft's files: without `latest.yml`, nobody on Windows gets the
update, and without the `.dmg`, nobody on a Mac hears about it.

The builds need the Firebase config for live tracklists. Set it once, from a folder
that has `firebase.config.json`:

```
gh secret set FIREBASE_CONFIG -R ilovemygirlsmind/nts-sidekick < firebase.config.json
```

Every other push is built too, without a release. The installers are at the bottom of
the run's page, under `Actions` on GitHub.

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

The app will now be in `bundle/mac-universal/NTS Sidekick.app`.

## Credits

- **[Romeo Van Snick](https://github.com/romeovs)** designed and built the original
  [NTS Desktop](https://github.com/romeovs/nts-desktop), which this is a fork of.
- **[tedigc](https://github.com/tedigc)** made
  [nts-desktop-app](https://github.com/tedigc/nts-desktop-app), where the main idea
  came from. In Romeo's words, its implementation "is way simpler and more elegant".
- **[ilovemygirlsmind](https://github.com/ilovemygirlsmind)** maintains this fork and
  its additions.

Like NTS Desktop, NTS Sidekick is released under the [MIT license](./LICENSE), copyright
Romeo Van Snick. It isn't affiliated with NTS.

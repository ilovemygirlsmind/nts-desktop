<div align="center">

<img src="./screens/icon.png" width="112" height="112" alt="" />

# NTS Sidekick

**[NTS Radio](https://www.nts.live) in your menu bar or taskbar.**<br />
Click `1` or `2` and it plays. No browser tab, no window in the way.

**[Download for Mac and Windows](https://github.com/ilovemygirlsmind/nts-sidekick/releases/latest)**

<p>
<img src="./screens/readme-menu-bar.gif" width="49%" alt="Clicking 1, then 2, in the Mac's menu bar. The channel turns red and the song playing shows next to it." />
<img src="./screens/readme-taskbar.gif" width="49%" alt="The same in the Windows taskbar, with the song playing in a box above the clock." />
<img src="./screens/readme-nts-icon.webp" width="98.5%" alt="Clicking the NTS icon in the Mac's menu bar opens the player below it, and clicking it again closes it." />
</p>

</div>

> [!IMPORTANT]
> **This is a fork. I didn't design or create the original app.**
> [NTS Desktop](https://github.com/romeovs/nts-desktop) was designed and built by
> **[Romeo Van Snick](https://github.com/romeovs)**, after an idea from
> [nts-desktop-app](https://github.com/tedigc/nts-desktop-app) by
> **[tedigc](https://github.com/tedigc)**. Something broken here? [Tell
> me](https://github.com/ilovemygirlsmind/nts-sidekick/issues), not them.

## What it does

<p align="center">
<img src="./screens/readme-channels.webp" width="32%" alt="Swiping sideways from NTS 1 to NTS 2 and the Infinite Mixtapes" />
<img src="./screens/readme-tracklist.webp" width="32%" alt="Swiping up on NTS 1 for the song playing and the ones before it" />
<img src="./screens/readme-mixtapes.webp" width="32%" alt="Turning the dial through the Infinite Mixtapes" />
</p>

- **Live radio.** Click `1` or `2` to play, and again to stop. Click the NTS logo to open
  the player, and swipe sideways to switch channels.
- **The tracklist.** Swipe up in the player for the song playing and the ones before it.
  The song can sit in the menu bar or above the taskbar too. On live radio, this needs an
  [NTS Supporter](https://www.nts.live/supporters) account.
- **Infinite Mixtapes.** Swipe to the third card and scroll to turn the dial.
- **The archive.** Drag a show's link from [nts.live](https://www.nts.live) onto the
  player.

Everything else is in the NTS logo's right-click menu.

## Install

**Mac.** [Download the `.dmg`](https://github.com/ilovemygirlsmind/nts-sidekick/releases/latest),
open it and drag the app to `Applications`. macOS blocks it the first time: go to
`System Settings > Privacy & Security` and click `Open Anyway`. The app tells you when
there's a new version.

**Windows.** [Download the `.exe`](https://github.com/ilovemygirlsmind/nts-sidekick/releases/latest)
and run it. If Windows warns you, choose `More info > Run anyway`. Then drag `1`, `2` and
the NTS logo out from behind the `^` arrow, so they stay in view. It updates itself.

The warnings are there because the app isn't signed.

**Logging in** is optional. If you're an NTS Supporter, right-click the NTS logo and pick
`Log in to get live tracks...` to see the songs on NTS 1 and 2. Your login is kept
encrypted on your computer.

<details>
<summary><b>Keyboard shortcuts</b></summary>

<br />

| Press | To |
| --- | --- |
| `ctrl + N` on a Mac, `ctrl + alt + N` on Windows | Open or close the player, from anywhere |
| `←` `→` | Switch between channels |
| `space` | Play or stop |
| `1` `2` | Play or stop that channel |
| `↑` `↓` | Turn the dial on the mixtapes, or change the volume elsewhere |
| `+` `-` | Change the volume |
| `T` | Open the tracklist |
| `C` | Open the chat |
| `esc` | Close the tracklist, then the player |
| `⌘Q` on a Mac, `ctrl + Q` on Windows | Quit |

</details>

<details>
<summary><b>More tips</b></summary>

<br />

- While a mixtape plays, its icon is in the menu bar or taskbar. Right-click it to stop
  the mixtape.
- On a Mac, turn on `Show Song in Menu Bar` in the NTS logo's menu to see the song
  there.
- On Windows, you can also copy a show's link, right-click the NTS logo and pick
  `Play Copied Show Link`.
- On Windows with a mouse, drag a card sideways to switch channels, and scroll down on a
  show for its tracklist.
- On Windows, drag the song's box anywhere, or right-click it to find the song on
  Spotify, YouTube or Bandcamp.
- On Windows, `Channel Buttons > Below the Song` moves the buttons out of the taskbar
  and into the corner.

</details>

## Credits

Designed and built by **[Romeo Van Snick](https://github.com/romeovs)** as
[NTS Desktop](https://github.com/romeovs/nts-desktop), after
**[tedigc](https://github.com/tedigc)**'s
[nts-desktop-app](https://github.com/tedigc/nts-desktop-app). This fork, with the ➀ and ➁
buttons, the track ID options, Infinite Mixtapes, Windows functionality, and extra
controls, is looked after by **[ilovemygirlsmind](https://github.com/ilovemygirlsmind)**.

Free, unofficial and not affiliated with NTS. [MIT license](./LICENSE), copyright Romeo
Van Snick. To build it yourself, see [Development](./docs/development.md).

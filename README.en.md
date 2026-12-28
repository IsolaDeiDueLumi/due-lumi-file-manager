# Due Lumi · File Manager

[![Published version](https://img.shields.io/github/v/release/IsolaDeiDueLumi/due-lumi-file-manager?include_prereleases&label=File%20Manager)](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/releases) [![Automated checks](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/actions/workflows/file-manager.yml/badge.svg?branch=main)](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/actions/workflows/file-manager.yml)

[Italiano](README.md) · Version 0.1.0-beta.1 · Foundry VTT 14

Test environment for the core features of this beta — Foundry VTT 14.371, locally and on a server. No specific game system or additional modules required.

**Developed and conceived by V. Isola dei due Lumi.**

Have you ever had dozens or even hundreds of images, videos, GIFs or music tracks, all properly named and described, yet nearly impossible to find among your Foundry folders?

Have you ever wanted to browse your files, preview a video or GIF, listen to an audio track and perhaps organise everything into custom categories without moving or modifying the original files?

**Due Lumi File Manager was designed to solve exactly these problems!**

## Index and change history

A successful full scan saves the most recent path list in this browser per user, world and game address. Start in Data and use Include subfolders to reuse it after reopening. Refresh after external changes. Browser storage restrictions may prevent persistence. Clearing site data removes local history and preferences too.

**Change history** shows up to 200 local operations with dates and paths for copies, uploads and folder creation. External changes are not tracked. Renaming or deleting collections only affects links stored in the browser. The module does not move, rename or delete original files.

## Drag onto the scene

As GM drag a card, a preview image or the label above the preview to the map. This edits the scene even in file read-only mode. Each drop references the original file and creates one centred tile up to 700 px on its longest side, preserving aspect ratio. Tiles start hidden. Select **Visible tile** to reveal new tiles immediately until you close the window or change the option.

GIFs may appear static on the canvas. Try WebM or MP4 for silent looping effects. Video controls remain available. On multi-level scenes check the floor before dropping. An unidentified floor cancels placement.

## Searching libraries

Open **Module folders** in the sidebar. Find a library by title or ID and open it, or stay in **Module folders** to search all libraries. Enter `fire` and click **Include subfolders**. Results show files across pages. Folder names do not count as matches. Try other terms without scanning again. Click **Back to folders** and clear the query to restore all folders.

Folders scroll in a single list. Only files use pages of 36. The first Data scan reads accessible directories with up to four concurrent requests. Results appear progressively and are sorted at completion. The window remembers previous listings, even after you stop scanning. After external changes, click **Refresh** to clear the cache and repeat the active search.

The catalogue combines Data folders with modules known to the world. Foundry permissions still apply and a listed library may be inaccessible. A complete scan can take time and memory. Stop it to narrow the search to one library.

## Setup and first steps

1. Stop Foundry. Create `Data/modules/due-lumi-file-manager/` in User Data and extract the contents of `due-lumi-file-manager.zip` directly into it. Check for `Data/modules/due-lumi-file-manager/module.json`.
2. Start Foundry and enable **Due Lumi – File Manager** in a test world. Log in as a full GM and click the logo with the folder badge. Move the button with the pointer or double right-click to reset. You can hide it in settings and assign a shortcut in Foundry’s keybindings.
3. Open a Data folder, select **Animations and GIFs** and **Include subfolders**, then search by filename. Hover over a video for a silent preview. Select it for controls, background options and its path. Animated WebP and AVIF files appear under Images. Playback depends on browser support.
4. Create a collection for your next session. Ctrl or Cmd selects multiple files, Shift selects a range. Favourites, recent items, pinned folders and collections are stored in this browser per world and user. Removing a collection leaves files intact. IT/EN changes the window language.
5. For more projects, visit [Isola dei Due Lumi](https://www.youtube.com/@IsolaDeiDueLumi).

## What changes on the server

Each window opens in read-only mode. Click **Read only** and confirm to enable writing. Create a personal folder under Data and open it to upload files. To duplicate media, select files, click **Copy files**, open the destination and choose **Copy here**. Copies pass through the browser and get a random suffix. Up to 20 files per operation and 64 MiB each, subject to server limits. If interrupted, check the destination before retrying. Completed uploads can remain.

This beta uses [Foundry V14 FilePicker](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html). It requires a full GM with browse permission and upload permission for writes. Only Data is supported. Hidden files, ambiguous paths and technical folders such as packs are excluded. Writes to modules, systems and worlds are blocked.

Use HTTPS or a local connection and trusted media you may share. Size and header checks cannot guarantee file integrity. The module’s safeguards apply to its own interface. Server permissions remain authoritative and anyone who knows a file URL may be able to access it. Audio previews play locally in the GM’s browser. Check your output when sharing audio.

## Suggested checks on 14.371

- Connect a player. Only the GM should see the button. Start a preview and close the window. Playback should stop without affecting the playlist or the player’s audio.
- If you use other drag-and-drop tools, open and close File Manager and repeat your usual workflow in a test scene. Each drop should place only one item. Clicking only previews. Dragging from the grid should create one tile without another upload. Check that the native picker still opens.
- Start a recursive search in a small folder and cancel. Expect a partial results notice. Hover over the status to see up to 20 skipped directories. Recursive scans start only on request.
- Optionally copy a small image you own to a disposable folder. Check both the new filename and the unchanged original in the native picker. Reopen File Manager to check that read-only mode is restored.

## How I work

Years of playing on Foundry have taught me where its limits are. By the third session in a row that I find myself doing something the hard way, I usually start wondering whether there’s a simpler way to do it. That’s how many projects at Isola dei Due Lumi began.

The original ideas and creative decisions are mine. I use AI to help with the technical work, particularly cross-checking data, comparing approaches and writing code. I review the results, test them in Foundry and decide what to keep, fix or change.

What works at my table might need a few tweaks at yours. Due Lumi modules and game systems will always be free of charge. Each project’s licence governs how you can use and customise it.

## Found a bug or have an idea?

[Report a bug](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/issues/new?template=bug.yml) · [Suggest a feature](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/issues/new?template=feature.yml) · [Community questions and feedback](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/discussions)

**[Telegram](https://t.me/+PNCVpO1432plMWZk)** is the quickest way to reach me directly. You can also get in touch through Isola dei Due Lumi on [Discord](https://discord.gg/5SyudF9qG7) or [Instagram](https://www.instagram.com/isola_dei_due_lumi/).

If something goes wrong, tell me which versions of Foundry, the game system and any relevant module you’re using, what you did and what happened. If you have an idea, tell me when it would have helped during a session.

*Ladies, gentlemen and everyone in between and off to the side, thank you for your trust and support.*

# WebOS

A premium browser-based desktop environment built with React, TypeScript, and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Current features

- Responsive desktop workspace, wallpaper choices, dock, and searchable app launcher
- Draggable, focusable, minimizable, maximizable, and closable application windows
- Alt+Tab application switching and keyboard launcher shortcut (Ctrl/Cmd+K)
- Notes with automatic browser-local saving
- Calculator
- File Explorer with folder creation, multi-file upload, download, search, and deletion
- Calendar with persistent event creation, date selection, and event removal
- Media Player with local audio playback and native playback controls
- Settings for theme, wallpaper, brightness, and volume preference
- App Library, System Monitor, quick settings, and notifications panel
- Installable PWA metadata and a service worker for previously cached app-shell assets

## Storage and privacy

Files, notes, and calendar events are stored in this browser's local storage. Uploaded files are limited to 3 MB each because the initial file workspace stores file data in browser storage. Clearing browser site data can remove this content. This is not a cloud drive or a server-backed sync service.

## Browser limitations

WebOS runs in a browser sandbox. It cannot directly control the computer's native Wi-Fi, hardware volume, system processes, or shell. Media playback uses browser-supported formats and user-selected local files. Offline support caches the app shell and same-origin assets after they have been visited online.

## Stack

- React 18 and TypeScript
- Vite 6
- Lucide React
- Browser LocalStorage and Service Worker APIs


## Continuous integration

GitHub Actions runs the production TypeScript/Vite build for pushes and pull requests targeting `main`.

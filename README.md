# WebOS

A premium browser-based desktop environment built with React, TypeScript, and Vite.

## Getting started

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Current preview features

- Responsive desktop workspace with three wallpapers
- Application dock and searchable launcher (Ctrl/Cmd + K)
- Draggable, focusable application windows
- Minimize, maximize, restore, and close controls
- Alt + Tab application switching
- Notes saved automatically in browser storage
- Calculator
- File Explorer preview
- Appearance settings and quick controls
- App Library, Calendar, Media Player, and System Monitor previews

## Scope and browser limitations

WebOS runs inside the browser. It does not have unrestricted access to the host operating system, native Wi-Fi controls, hardware telemetry, or arbitrary shell commands. File access is provided only through browser-mediated user actions and permissions.

## Stack

- React 18
- TypeScript
- Vite
- Lucide React
- Browser LocalStorage (initial preferences and notes)

This is the foundation for the broader WebOS roadmap.
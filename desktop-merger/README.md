# Amvisors Merge Studio

This folder now contains two delivery modes that share the same merge engine:

- `merge.js`
  Current command-line flow and standalone `pkg` build.
- `electron-app/`
  Branded Windows desktop application with folder pickers and progress UI.

## Local development

Install dependencies:

```powershell
npm install
```

Run the desktop app:

```powershell
npm run dev:desktop
```

Run the CLI version:

```powershell
npm run start:cli
```

## Windows installer build

Create the normal desktop installer and shortcut flow:

```powershell
npm run dist:win
```

Installer output will be written to `desktop-merger/dist/`.

## Branding assets

If you want a custom Windows app icon, place an `.ico` file in:

`desktop-merger/build-assets/icon.ico`

Then add the icon path in the Electron builder config if needed.

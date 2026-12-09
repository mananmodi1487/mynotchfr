<div align="center">
  <h1>MyNotchFR</h1>
  <p>Interactive Dynamic Island &amp; desktop notch utility for Windows.</p>
</div>

<div align="center">
<a href="https://mananmodi1487.github.io/mananmodi1487/?repo=mynotchfr"><img src="https://raw.githubusercontent.com/mananmodi1487/mananmodi1487/main/assets/project-mynotch.svg" alt="MyNotchFR interactive 3D system map preview" width="100%" /></a>
<p><a href="https://mananmodi1487.github.io/mananmodi1487/?repo=mynotchfr"><strong>OPEN INTERACTIVE 3D SYSTEM MAP ↗</strong></a><br/><sub>Drag modules · orbit the scene · zoom · inspect source files</sub></p>
</div>

## Features



## Features

- Floating "dynamic island" notch with expandable panels
- Quick hardware controls panel
- Media panel with synced lyrics and album art
- Encrypted ephemeral-key QR file transfer between devices
- Clipboard/file shelf panel
- Focus tools panel
- Global hotkeys (Ctrl+Alt+M mic mute, Ctrl+Alt+C color picker, Esc collapse)

## Requirements

- Node.js (20+)
- npm

## Run locally

```bash
npm install
npm run dev
```

The app starts on port 3000. No API keys or external services are required — everything runs locally in the browser.

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serve the production build locally
```

## Native Windows app (Tauri)

MyNotchFR ships as a native Windows `.exe` built with [Tauri](https://tauri.app/).

### Easy install

Grab the latest installer from the [Releases page](https://github.com/mananmodi1487/mynotchfr/releases) — run the `.exe` installer and you're done.

### Build from source

Requirements on Windows:
- Node.js 20+
- Rust toolchain (`rustup` default + the MSVC linker — install Visual Studio Build Tools with the "C++ build tools" workload if you don't have them)
- The Windows Tauri prerequisites

```bash
npm install
npm run tauri dev     # run in development
npm run tauri build   # produce the NSIS installer in src-tauri/target/release/bundle/nsis/
```

CI (`.github/workflows/build-windows.yml`) builds the installer on every `v*` tag push and publishes it as a GitHub Release automatically.

## Project structure

```
src/
  App.tsx                 # root component, global hotkeys, layout
  main.tsx                # React entry point
  components/             # NotchIsland, DesktopStage, SettingsModal, QR transfer, panels/
  utils/                  # notch logic, QR + ephemeral key generation, audio engine
  data/                   # seed data
  types/                  # shared types
```

## License

MIT — see [LICENSE](LICENSE).

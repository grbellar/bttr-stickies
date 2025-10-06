# Bttr Stickies

A modern, cross-platform sticky notes application built with Tauri and vanilla JavaScript. Features a clean, Mac-inspired design with drag-and-drop functionality, multiple color themes, and persistent storage.

## Features

- ✨ Create unlimited sticky notes
- 🎨 5 color themes (yellow, pink, green, blue, purple)
- 🖱️ Drag notes anywhere on screen
- 📝 Edit notes in-place
- 💾 Automatic save (localStorage)
- 🗑️ Delete individual notes or clear all
- 🔽 Minimize notes to save space

## Prerequisites

Before running this app, you need to install:

### 1. Node.js and npm
- Download from [nodejs.org](https://nodejs.org/)
- Verify installation: `node --version` and `npm --version`

### 2. Rust
- Install via rustup (recommended):
  ```bash
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  ```
- After installation, restart your terminal or run:
  ```bash
  source "$HOME/.cargo/env"
  ```
- Verify installation: `rustc --version` and `cargo --version`

## Getting Started

### 1. Clone or download this repository

### 2. Install dependencies
Navigate to the project directory and run:
```bash
cd bttr-stickies
npm install
```

### 3. Run in development mode
```bash
npm run tauri dev
```

This will:
- Start the development server
- Compile the Rust backend (first run takes a few minutes)
- Open the app window

The app will automatically reload when you make changes to the frontend code.

## Building for Distribution

### Build for macOS
```bash
npm run tauri build
```

This creates:
- `.app` bundle in `src-tauri/target/release/bundle/macos/`
- `.dmg` installer in `src-tauri/target/release/bundle/dmg/`

The `.dmg` file can be distributed via your website for users to download and install.

### Build for other platforms
Tauri supports Windows and Linux as well. The same build command will create platform-specific installers based on your current OS.

## Project Structure

```
bttr-stickies/
├── src/                    # Frontend files
│   ├── index.html         # Main HTML
│   ├── main.js            # JavaScript logic
│   └── styles.css         # Styling
├── src-tauri/             # Rust backend
│   ├── src/
│   │   ├── lib.rs        # Rust application code
│   │   └── main.rs       # Entry point
│   ├── Cargo.toml        # Rust dependencies
│   └── tauri.conf.json   # Tauri configuration
└── package.json           # Node dependencies
```

## Development Commands

- `npm run tauri dev` - Start development server with hot-reload
- `npm run tauri build` - Build production app for distribution
- `npm run tauri icon` - Generate app icons (requires source icon)

## Troubleshooting

### First build is slow
The first time you run `npm run tauri dev`, Rust needs to download and compile all dependencies. This can take 5-10 minutes. Subsequent builds will be much faster.

### App doesn't start on macOS
You might need to allow the app in System Preferences > Security & Privacy if macOS blocks it.

### Build errors
Make sure you have:
- Latest Rust version: `rustup update`
- All dependencies installed: `npm install`
- Correct Node version (14+ recommended)

## Technologies Used

- **[Tauri](https://tauri.app/)** - Framework for building desktop apps with web technologies
- **Rust** - Backend language for performance and security
- **Vanilla JavaScript** - No framework dependencies, pure JS
- **HTML5/CSS3** - Modern web standards

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.
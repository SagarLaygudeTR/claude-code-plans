# Claude Code Plans

A desktop app to view and browse Claude Code plan files (`~/.claude/plans/*.md`).

![Plans List](screenshots/plans-list.png)

![Plan Detail](screenshots/plan-detail.png)

## Features

- Browse all your Claude Code plans in one place
- Table of contents with collapsible sections
- Filter/search plans by name
- Multiple themes (warm light, dark, monokai, etc.)
- Syntax highlighting for code blocks
- Copy plan content to clipboard
- Open any `.md` file via path input

## Privacy

**No analytics. No tracking. Completely offline.**

This app runs entirely on your local machine. It only reads files from your `~/.claude/plans/` directory. No data is ever sent anywhere.

## Installation

### Homebrew (macOS, Apple Silicon)

```bash
brew tap SagarLaygudeTR/tap
brew install --cask claude-code-plans
```

### Direct Download

Download the latest release from [GitHub Releases](https://github.com/SagarLaygudeTR/claude-code-plans/releases):

- **macOS (Apple Silicon)**: `Claude.Code.Plans-x.x.x-arm64-mac.zip` or `.dmg`

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run electron:dev

# Build for macOS
npm run electron:build:mac
```

## License

MIT

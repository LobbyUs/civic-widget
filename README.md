# 🏛️ CivicWidget — Open Source Civic Transparency Component

> A plug-and-play React component for civic transparency. Find representatives, voting records, and bills by ZIP code — powered entirely by free public APIs.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Built by LobbyUs](https://img.shields.io/badge/built%20by-LobbyUs-4f8ef7)](https://lobbyus.us)

---

## What It Does

Drop a ZIP code in. Get:

- 🏛️ **Your Representatives** — Federal, state, and local officials
- 🗳️ **Voting Records** — How your reps actually voted on legislation
- 📋 **Bill Tracker** — Active bills in Congress, filterable and searchable

No backend required. No proprietary data. Just public APIs.

---

## Quick Start

```jsx
import CivicWidget from './src/components/CivicWidget'

function App() {
  return (
    <CivicWidget
      congressApiKey="YOUR_KEY"   // Free: https://api.congress.gov/sign-up
      googleCivicKey="YOUR_KEY"   // Free: https://console.cloud.google.com
      defaultZip="48035"
      theme="dark"
    />
  )
}
```

---

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `congressApiKey` | string | `"DEMO_KEY"` | Congress.gov API key (free) |
| `googleCivicKey` | string | `""` | Google Civic API key (free, for local reps) |
| `defaultZip` | string | `""` | Pre-fill a ZIP code |
| `theme` | `"dark" \| "light"` | `"dark"` | Color theme |
| `accentColor` | string | `"#4f8ef7"` | Hex color for accents |
| `showBranding` | boolean | `true` | Show CivicWidget branding |

---

## Free API Keys

**Congress.gov** (federal bills + voting records):
→ https://api.congress.gov/sign-up — instant, no credit card

**Google Civic Information API** (state + local officials):
→ https://console.cloud.google.com → Enable "Civic Information API"
→ Free tier: 25,000 requests/day

Without Google Civic key, the widget falls back to federal reps only via Congress.gov.

---

## Data Sources

| Data | Source | Cost |
|------|--------|------|
| Federal representatives | Congress.gov API | Free |
| Voting records | Congress.gov API | Free |
| Bills & legislation | Congress.gov API | Free |
| State + local officials | Google Civic Information API | Free |
| ZIP → State lookup | Zippopotam.us | Free |

No proprietary data. No hidden costs. All data is fetched client-side directly from public APIs.

---

## Contributing

This component is the open-source civic transparency layer behind [LobbyUs](https://lobbyus.us). Contributions welcome.

- **Bug reports** → Open an issue
- **Feature requests** → Open an issue with `[Feature]` prefix
- **PRs** → Fork, branch, PR against `main`

Areas we'd love help with:
- Additional state/local data sources
- Accessibility (a11y) improvements
- Internationalization
- More bill analysis features

---

## Built With

- React 18
- Congress.gov Public API
- Google Civic Information API
- Zero backend dependencies

---

## License

MIT © [LobbyUs](https://lobbyus.us)

---

*CivicWidget is the open-source civic layer behind LobbyUs — a platform democratizing civic influence for every American. [Learn more →](https://lobbyus.us)*

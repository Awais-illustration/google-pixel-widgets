# Google Pixel Widgets

A fun idea by **Awais Ali** for enthusiasts who love Google Pixel **Material You** inspired **Clock** and **Weather** widgets on Linux! Native **Cinnamon desklets** (works on Linux distros with Cinnamon, like Linux Mint, Ubuntu Cinnamon, Fedora Cinnamon, Arch/Manjaro Cinnamon, Debian Cinnamon) plus a **live interactive web preview & installable PWA** for **Android (Motorola G75)** and any browser.

## What's Inside

| Path | Description |
| :--- | :--- |
| `pixel-clock@antigravity/` | Native Cinnamon Clock Desklet (v1.1.0) |
| `pixel-temperature@antigravity/` | Native Cinnamon Weather & AQI Desklet (v2.0.0) |
| `docs/` | Live interactive explorer & installable Android PWA (ready for GitHub Pages) |
| `android/README.md` | Easy setup guide for Motorola G75 / Android (PWA + KWGT color tokens) |
| `install.sh` / `uninstall.sh` | One-command install & removal for Linux Mint |

---

## Widgets & Features

### 1. Pixel Clock (`pixel-clock@antigravity`)
- **7 Shapes / Styles**:
  - `Pixel Scallop` (Minimal 12-lobe Pixel 7 style)
  - `Scallop Classic` (12 / 3 / 6 / 9 numerals & date pill)
  - `Pixel Pebble` (Tilted organic analog)
  - `Pixel Clover` (4-lobe analog)
  - `Squircle Analog`
  - `Stacked Digital` (Pixel lockscreen)
  - `Horizontal Digital` (At a Glance)
- **6 Material You Palettes**: `Lemongrass`, `Ocean`, `Sage`, `Lavender`, `Peach`, `Monochrome`
- **Auto / Light / Dark Mode** (follows Linux Mint theme live)
- **3 Surface Styles**: `Filled`, `Translucent`, `Minimal` (frameless)
- 12h/24h, seconds & smooth sweeping dot, custom date format, font picker, scale, drop shadow

### 2. Pixel Weather & Temperature (`pixel-temperature@antigravity`)
- **9 Layouts**:
  - `Pixel Pebble — Incline (↗)` & `Decline (↘)`
  - `Forecast Card — Compact (4×2)` & `Full (Hourly + 3-Day + Sun)`
  - `Sun, Rain & UV Prediction Card`
  - `AQI & Air Quality Gauge Card`
  - `Horizontal Weather Pill`, `Scallop Weather Badge`, `Clover Weather Badge`
- **Live Weather & Air Quality** via [Open-Meteo](https://open-meteo.com/) (no API key required!)
- **7 Palettes**: `Peach`, `Lemongrass`, `Cream`, `Ocean`, `Sage`, `Lavender`, `Mono`
- **3 Icon Styles**: `Pixel 3D`, `Minimal Line`, `Color Emojis` + live weather animations
- Location presets, IP auto-detect (`ipwho.is`), custom city search, or manual GPS coordinates

---

## Install on Linux Mint (Cinnamon)

```bash
chmod +x install.sh
./install.sh
```

Then open **Menu → Desklets → Manage**, select **Pixel Clock** and **Pixel Weather & Temperature**, and click **+**. Right-click either desklet to customize shape, palette, location, font, and size.

To remove later:
```bash
chmod +x uninstall.sh
./uninstall.sh
```

---

## Explore Live & Use on Android (Motorola G75)

1. Push this repo to GitHub.
2. Go to **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **`main`**, Folder: **`/docs`**
3. Open your live link on your phone or browser:
   `https://<your-username>.github.io/<repo-name>/`
4. See [android/README.md](android/README.md) for installing it as a fullscreen **Android PWA** or recreating it as a native home screen widget with **KWGT** using the exact color tokens.

---

## License

Released under the [MIT License](LICENSE).

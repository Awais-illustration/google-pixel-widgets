# Using Pixel Mint Widgets on Android (Motorola G75)

Because Linux Mint Cinnamon desklets (`.js` + Cairo + Clutter) cannot run natively on Android, this repository includes two easy ways to get the exact same Google Pixel-inspired widgets on your **Motorola G75**:

---

## Option 1: Install the Live Web App (Easiest — Free, 1 Minute)

Once you upload this repository to GitHub and enable **GitHub Pages** (Settings → Pages → Source: `main` branch, folder: `/docs`):

1. Open your GitHub Pages link in **Chrome** on your Motorola G75:
   ```
   https://<your-username>.github.io/<repo-name>/
   ```
2. Tap Chrome's menu (**⋮**) → **Add to Home screen** / **Install app**.
3. Open **Pixel Widgets** from your home screen — it launches fullscreen with:
   - All **7 Clock styles** and **7 Weather styles**
   - All **7 Material You palettes** + live **Light / Dark / Auto** mode
   - Live **Open-Meteo Weather & US AQI** (no API key needed)
   - A **Fullscreen Mode** button that hides all controls for a clean desk/bedside clock

---

## Option 2: Real Android Home Screen Widgets (KWGT)

If you want them sitting directly on your **Motorola G75 home screen** alongside your app icons:

1. Install **KWGT (Kustom Widget Maker)** from the Google Play Store.
2. Add a blank KWGT widget to your home screen, tap it to open the editor.
3. Use these exact **Material You color tokens** from the Linux Mint desklets so everything matches:

| Palette | Light Surface | Light Primary | Light Accent | Dark Surface | Dark Primary | Dark Accent |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Lemongrass** | `#E2F0C9` | `#335616` | `#1C6F73` | `#262F1D` | `#C6E28F` | `#68CFD3` |
| **Peach** | `#FEF0E7` | `#915825` | `#DA6F26` | `#30231C` | `#FFBE8B` | `#FFA966` |
| **Cream** | `#FDF1E8` | `#2B2A29` | `#3283DB` | `#242221` | `#F1EBE6` | `#82C8FF` |
| **Ocean** | `#D7ECF8` | `#0B567A` | `#C84752` | `#192730` | `#8FD3F6` | `#FFA8AF` |
| **Sage** | `#D7ECDA` | `#1F6337` | `#C45A32` | `#1B2A20` | `#93D9A6` | `#FFB396` |
| **Lavender** | `#E7DFFF` | `#4F36B8` | `#B93F74` | `#241F36` | `#CBC0FF` | `#FFA9CD` |
| **Mono** | `#F2F4F2` | `#1F2421` | `#4A6655` | `#1C1F1E` | `#E4E9E6` | `#9FC2AC` |

### Useful KWGT Formulas
- **24h / 12h Time**: `$df(hh:mm)$` or `$df(HH:mm)$`
- **Date**: `$df(EEE, MMM d)$`
- **Temperature**: `$wi(temp)$°`
- **Condition**: `$wi(cond)$`
- **Font**: `Montserrat` (built into KWGT or downloadable from Google Fonts)

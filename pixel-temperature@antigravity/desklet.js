const Cairo = imports.cairo;
const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Mainloop = imports.mainloop;
const Pango = imports.gi.Pango;
const PangoCairo = imports.gi.PangoCairo;
const Soup = imports.gi.Soup;
const St = imports.gi.St;

const Desklet = imports.ui.desklet;
const Settings = imports.ui.settings;

// Default uses automatic IP-based location detection (override via settings)
const LOCATION_PRESETS = {};

const PALETTES = {
    peach: {
        light: {
            surface: [0.996, 0.941, 0.906],
            surfaceVariant: [0.973, 0.878, 0.820],
            innerCard: [1.000, 0.984, 0.973],
            primary: [0.569, 0.345, 0.145],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.478, 0.314, 0.180],
            tertiary: [0.855, 0.435, 0.149],
            onSurface: [0.478, 0.278, 0.114],
            onSurfaceVar: [0.545, 0.380, 0.255],
            outline: [0.847, 0.694, 0.592],
            isDark: false
        },
        dark: {
            surface: [0.188, 0.137, 0.110],
            surfaceVariant: [0.255, 0.188, 0.149],
            innerCard: [0.231, 0.173, 0.137],
            primary: [1.000, 0.745, 0.545],
            onPrimary: [0.282, 0.141, 0.047],
            secondary: [0.882, 0.741, 0.631],
            tertiary: [1.000, 0.663, 0.400],
            onSurface: [1.000, 0.914, 0.851],
            onSurfaceVar: [0.816, 0.694, 0.608],
            outline: [0.490, 0.369, 0.294],
            isDark: true
        }
    },
    lemongrass: {
        light: {
            surface: [0.898, 0.941, 0.796],
            surfaceVariant: [0.820, 0.890, 0.686],
            innerCard: [0.957, 0.980, 0.902],
            primary: [0.212, 0.322, 0.067],
            onPrimary: [0.96, 0.98, 0.90],
            secondary: [0.329, 0.420, 0.196],
            tertiary: [0.110, 0.435, 0.451],
            onSurface: [0.184, 0.275, 0.063],
            onSurfaceVar: [0.333, 0.420, 0.200],
            outline: [0.588, 0.686, 0.427],
            isDark: false
        },
        dark: {
            surface: [0.208, 0.188, 0.012],
            surfaceVariant: [0.275, 0.251, 0.047],
            innerCard: [0.255, 0.235, 0.039],
            primary: [0.882, 0.886, 0.820],
            onPrimary: [0.169, 0.153, 0.016],
            secondary: [0.761, 0.769, 0.635],
            tertiary: [0.682, 0.808, 1.000],
            onSurface: [0.898, 0.902, 0.847],
            onSurfaceVar: [0.745, 0.749, 0.643],
            outline: [0.443, 0.420, 0.204],
            isDark: true
        }
    },
    cream: {
        light: {
            surface: [0.992, 0.945, 0.910],
            surfaceVariant: [0.953, 0.890, 0.847],
            innerCard: [1.000, 1.000, 1.000],
            primary: [0.169, 0.165, 0.161],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.353, 0.341, 0.329],
            tertiary: [0.196, 0.514, 0.859],
            onSurface: [0.153, 0.145, 0.141],
            onSurfaceVar: [0.388, 0.369, 0.353],
            outline: [0.788, 0.745, 0.714],
            isDark: false
        },
        dark: {
            surface: [0.141, 0.133, 0.129],
            surfaceVariant: [0.208, 0.196, 0.188],
            innerCard: [0.188, 0.176, 0.173],
            primary: [0.945, 0.922, 0.902],
            onPrimary: [0.141, 0.133, 0.129],
            secondary: [0.776, 0.745, 0.718],
            tertiary: [0.510, 0.784, 1.000],
            onSurface: [0.957, 0.937, 0.922],
            onSurfaceVar: [0.718, 0.690, 0.667],
            outline: [0.396, 0.376, 0.361],
            isDark: true
        }
    },
    ocean: {
        light: {
            surface: [0.878, 0.941, 0.980],
            surfaceVariant: [0.769, 0.886, 0.949],
            innerCard: [0.969, 0.992, 1.000],
            primary: [0.039, 0.341, 0.494],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.227, 0.392, 0.482],
            tertiary: [0.165, 0.561, 0.863],
            onSurface: [0.024, 0.196, 0.290],
            onSurfaceVar: [0.224, 0.357, 0.431],
            outline: [0.494, 0.686, 0.788],
            isDark: false
        },
        dark: {
            surface: [0.098, 0.153, 0.192],
            surfaceVariant: [0.145, 0.224, 0.275],
            innerCard: [0.133, 0.200, 0.247],
            primary: [0.569, 0.831, 0.969],
            onPrimary: [0.000, 0.204, 0.290],
            secondary: [0.663, 0.776, 0.839],
            tertiary: [0.498, 0.788, 1.000],
            onSurface: [0.875, 0.945, 0.980],
            onSurfaceVar: [0.620, 0.733, 0.796],
            outline: [0.302, 0.431, 0.506],
            isDark: true
        }
    },
    sage: {
        light: {
            surface: [0.863, 0.937, 0.875],
            surfaceVariant: [0.753, 0.878, 0.773],
            innerCard: [0.965, 0.992, 0.969],
            primary: [0.122, 0.388, 0.216],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.294, 0.388, 0.314],
            tertiary: [0.145, 0.525, 0.420],
            onSurface: [0.059, 0.220, 0.118],
            onSurfaceVar: [0.231, 0.341, 0.259],
            outline: [0.494, 0.678, 0.529],
            isDark: false
        },
        dark: {
            surface: [0.106, 0.165, 0.125],
            surfaceVariant: [0.153, 0.231, 0.180],
            innerCard: [0.137, 0.208, 0.161],
            primary: [0.576, 0.851, 0.651],
            onPrimary: [0.047, 0.216, 0.106],
            secondary: [0.659, 0.784, 0.690],
            tertiary: [0.514, 0.835, 0.737],
            onSurface: [0.855, 0.937, 0.882],
            onSurfaceVar: [0.616, 0.741, 0.651],
            outline: [0.302, 0.443, 0.341],
            isDark: true
        }
    },
    lavender: {
        light: {
            surface: [0.914, 0.886, 1.000],
            surfaceVariant: [0.835, 0.788, 0.988],
            innerCard: [0.976, 0.969, 1.000],
            primary: [0.310, 0.212, 0.722],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.361, 0.329, 0.478],
            tertiary: [0.655, 0.278, 0.671],
            onSurface: [0.145, 0.078, 0.380],
            onSurfaceVar: [0.306, 0.263, 0.439],
            outline: [0.600, 0.529, 0.855],
            isDark: false
        },
        dark: {
            surface: [0.141, 0.122, 0.212],
            surfaceVariant: [0.200, 0.173, 0.294],
            innerCard: [0.180, 0.157, 0.267],
            primary: [0.796, 0.753, 1.000],
            onPrimary: [0.180, 0.114, 0.439],
            secondary: [0.753, 0.718, 0.863],
            tertiary: [0.925, 0.659, 0.941],
            onSurface: [0.922, 0.898, 1.000],
            onSurfaceVar: [0.710, 0.678, 0.816],
            outline: [0.392, 0.345, 0.545],
            isDark: true
        }
    },
    mono: {
        light: {
            surface: [0.949, 0.957, 0.953],
            surfaceVariant: [0.875, 0.890, 0.882],
            innerCard: [1.000, 1.000, 1.000],
            primary: [0.122, 0.141, 0.129],
            onPrimary: [0.98, 0.99, 0.98],
            secondary: [0.286, 0.322, 0.298],
            tertiary: [0.251, 0.451, 0.541],
            onSurface: [0.078, 0.094, 0.086],
            onSurfaceVar: [0.329, 0.365, 0.341],
            outline: [0.690, 0.718, 0.698],
            isDark: false
        },
        dark: {
            surface: [0.110, 0.122, 0.122],
            surfaceVariant: [0.169, 0.184, 0.184],
            innerCard: [0.153, 0.169, 0.169],
            primary: [0.894, 0.914, 0.902],
            onPrimary: [0.110, 0.125, 0.114],
            secondary: [0.729, 0.761, 0.741],
            tertiary: [0.561, 0.784, 0.878],
            onSurface: [0.933, 0.949, 0.937],
            onSurfaceVar: [0.667, 0.706, 0.682],
            outline: [0.345, 0.376, 0.357],
            isDark: true
        }
    }
};

const WMO_INFO = {
    0: { label: "Sunny", nightLabel: "Clear", icon: "clear", emoji: "☀️", nightEmoji: "🌙" },
    1: { label: "Mostly Sunny", nightLabel: "Mostly Clear", icon: "partly", emoji: "🌤️", nightEmoji: "🌙" },
    2: { label: "Partly Cloudy", nightLabel: "Partly Cloudy", icon: "partly", emoji: "⛅", nightEmoji: "☁️" },
    3: { label: "Mostly Cloudy", nightLabel: "Cloudy", icon: "cloudy", emoji: "☁️", nightEmoji: "☁️" },
    45: { label: "Foggy", nightLabel: "Foggy", icon: "fog", emoji: "🌫️", nightEmoji: "🌫️" },
    48: { label: "Rime Fog", nightLabel: "Rime Fog", icon: "fog", emoji: "🌫️", nightEmoji: "🌫️" },
    51: { label: "Light Drizzle", nightLabel: "Light Drizzle", icon: "rain", emoji: "🌦️", nightEmoji: "🌧️" },
    53: { label: "Drizzle", nightLabel: "Drizzle", icon: "rain", emoji: "🌧️", nightEmoji: "🌧️" },
    55: { label: "Dense Drizzle", nightLabel: "Dense Drizzle", icon: "rain", emoji: "🌧️", nightEmoji: "🌧️" },
    56: { label: "Freezing Drizzle", nightLabel: "Freezing Drizzle", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    57: { label: "Freezing Drizzle", nightLabel: "Freezing Drizzle", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    61: { label: "Light Rain", nightLabel: "Light Rain", icon: "rain", emoji: "🌦️", nightEmoji: "🌧️" },
    63: { label: "Rain", nightLabel: "Rain", icon: "rain", emoji: "🌧️", nightEmoji: "🌧️" },
    65: { label: "Heavy Rain", nightLabel: "Heavy Rain", icon: "rain", emoji: "🌧️", nightEmoji: "🌧️" },
    66: { label: "Freezing Rain", nightLabel: "Freezing Rain", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    67: { label: "Freezing Rain", nightLabel: "Freezing Rain", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    71: { label: "Light Snow", nightLabel: "Light Snow", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    73: { label: "Snow", nightLabel: "Snow", icon: "snow", emoji: "❄️", nightEmoji: "❄️" },
    75: { label: "Heavy Snow", nightLabel: "Heavy Snow", icon: "snow", emoji: "❄️", nightEmoji: "❄️" },
    77: { label: "Snow Grains", nightLabel: "Snow Grains", icon: "snow", emoji: "❄️", nightEmoji: "❄️" },
    80: { label: "Showers", nightLabel: "Showers", icon: "rain", emoji: "🌦️", nightEmoji: "🌧️" },
    81: { label: "Rain Showers", nightLabel: "Rain Showers", icon: "rain", emoji: "🌧️", nightEmoji: "🌧️" },
    82: { label: "Heavy Showers", nightLabel: "Heavy Showers", icon: "storm", emoji: "⛈️", nightEmoji: "⛈️" },
    85: { label: "Snow Showers", nightLabel: "Snow Showers", icon: "snow", emoji: "🌨️", nightEmoji: "🌨️" },
    86: { label: "Snow Showers", nightLabel: "Snow Showers", icon: "snow", emoji: "❄️", nightEmoji: "❄️" },
    95: { label: "Thunderstorm", nightLabel: "Thunderstorm", icon: "storm", emoji: "⛈️", nightEmoji: "⛈️" },
    96: { label: "Storm & Hail", nightLabel: "Storm & Hail", icon: "storm", emoji: "⛈️", nightEmoji: "⛈️" },
    99: { label: "Severe Storm", nightLabel: "Severe Storm", icon: "storm", emoji: "⛈️", nightEmoji: "⛈️" }
};

function getWmoMeta(code, isDay) {
    const info = WMO_INFO[code] || WMO_INFO[0];
    return {
        label: isDay ? info.label : info.nightLabel,
        icon: info.icon,
        emoji: isDay ? info.emoji : info.nightEmoji
    };
}

function getTempEmoji(tempC, icon, isDay, wmoCode = null) {
    if (tempC !== null && !isNaN(tempC)) {
        if (tempC >= 36) return "🥵";
        if (tempC <= 7) return "🥶";
    }
    if (wmoCode !== null && WMO_INFO[wmoCode]) {
        return isDay ? WMO_INFO[wmoCode].emoji : WMO_INFO[wmoCode].nightEmoji;
    }
    const match = Object.values(WMO_INFO).find((w) => w.icon === icon);
    if (!match) return isDay ? "☀️" : "🌙";
    return isDay ? match.emoji : match.nightEmoji;
}

function getAqiInfo(aqi, isDark) {
    if (aqi === null || aqi === undefined || isNaN(aqi)) {
        return { label: "—", color: isDark ? [0.65, 0.72, 0.76] : [0.42, 0.46, 0.50] };
    }
    if (aqi <= 50) return { label: "Good", color: isDark ? [0.44, 0.87, 0.54] : [0.15, 0.56, 0.25] };
    if (aqi <= 100) return { label: "Moderate", color: isDark ? [0.98, 0.84, 0.34] : [0.76, 0.56, 0.04] };
    if (aqi <= 150) return { label: "Sensitive", color: isDark ? [1.0, 0.67, 0.34] : [0.85, 0.41, 0.06] };
    if (aqi <= 200) return { label: "Unhealthy", color: isDark ? [1.0, 0.47, 0.47] : [0.80, 0.17, 0.17] };
    if (aqi <= 300) return { label: "Very Poor", color: isDark ? [0.82, 0.56, 1.0] : [0.53, 0.19, 0.72] };
    return { label: "Hazardous", color: isDark ? [0.95, 0.42, 0.58] : [0.55, 0.08, 0.22] };
}

class SystemThemeWatcher {
    constructor(onChange) {
        this._onChange = onChange;
        this._monitors = [];
        const src = Gio.SettingsSchemaSource.get_default();
        const specs = [
            { id: "org.x.apps.portal", key: "color-scheme" },
            { id: "org.gnome.desktop.interface", key: "color-scheme" },
            { id: "org.cinnamon.desktop.interface", key: "gtk-theme" }
        ];
        for (const sp of specs) {
            try {
                const schema = src ? src.lookup(sp.id, true) : null;
                if (!schema || !schema.has_key(sp.key)) continue;
                const gset = new Gio.Settings({ settings_schema: schema });
                const sigId = gset.connect(`changed::${sp.key}`, () => {
                    if (this._onChange) this._onChange(this.isDark());
                });
                this._monitors.push({ gset, key: sp.key, id: sp.id, sigId });
            } catch (e) {}
        }
    }

    isDark() {
        for (const m of this._monitors) {
            if (m.key === "color-scheme") {
                try {
                    const val = (m.gset.get_string(m.key) || "").toLowerCase();
                    if (val === "prefer-dark") return true;
                    if (val === "prefer-light") return false;
                } catch (e) {}
            }
        }
        for (const m of this._monitors) {
            if (m.key === "gtk-theme") {
                try {
                    const theme = m.gset.get_string(m.key) || "";
                    if (/\bdark\b/i.test(theme)) return true;
                    return false;
                } catch (e) {}
            }
        }
        return false;
    }

    destroy() {
        for (const m of this._monitors) {
            try { m.gset.disconnect(m.sigId); } catch (e) {}
        }
        this._monitors = [];
        this._onChange = null;
    }
}

const TEXT_DECODER = new TextDecoder("utf-8");

function readFileText(path) {
    try {
        const [ok, bytes] = GLib.file_get_contents(path);
        if (!ok || !bytes) return null;
        return TEXT_DECODER.decode(bytes).trim();
    } catch (e) {
        return null;
    }
}

function setSource(cr, rgb, alpha = 1.0) {
    cr.setSourceRGBA(rgb[0], rgb[1], rgb[2], alpha);
}

function roundedRectPath(cr, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    cr.newPath();
    cr.arc(x + w - rad, y + rad, rad, -Math.PI / 2, 0);
    cr.arc(x + w - rad, y + h - rad, rad, 0, Math.PI / 2);
    cr.arc(x + rad, y + h - rad, rad, Math.PI / 2, Math.PI);
    cr.arc(x + rad, y + rad, rad, Math.PI, 1.5 * Math.PI);
    cr.closePath();
}

function superellipsePath(cr, cx, cy, rx, ry, power = 4.2, steps = 160) {
    const exp = 2 / power;
    cr.newPath();
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);
        const x = cx + rx * Math.sign(ct) * Math.pow(Math.abs(ct), exp);
        const y = cy + ry * Math.sign(st) * Math.pow(Math.abs(st), exp);
        if (i === 0) cr.moveTo(x, y);
        else cr.lineTo(x, y);
    }
    cr.closePath();
}

// Signature Pixel Weather tilted pebble — incline (↗) or decline (↘)
function pixelWeatherPebblePath(cr, cx, cy, rx, ry, tiltRad = -0.82, steps = 220) {
    const ctilt = Math.cos(tiltRad);
    const stilt = Math.sin(tiltRad);
    const exp = 2 / 2.28;
    cr.newPath();
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);
        const asym = 1.0 - 0.10 * ct - 0.05 * Math.sin(2 * t);
        const lx = rx * asym * Math.sign(ct) * Math.pow(Math.abs(ct), exp);
        const ly = ry * asym * Math.sign(st) * Math.pow(Math.abs(st), exp);
        const x = cx + lx * ctilt - ly * stilt;
        const y = cy + lx * stilt + ly * ctilt;
        if (i === 0) cr.moveTo(x, y);
        else cr.lineTo(x, y);
    }
    cr.closePath();
}

function scallopPath(cr, cx, cy, baseR, lobes = 12, ampRatio = 0.056, steps = 240) {
    const amp = baseR * ampRatio;
    cr.newPath();
    for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const r = baseR + amp * Math.cos(lobes * theta);
        const x = cx + r * Math.cos(theta);
        const y = cy + r * Math.sin(theta);
        if (i === 0) cr.moveTo(x, y);
        else cr.lineTo(x, y);
    }
    cr.closePath();
}

function clover4Path(cr, cx, cy, baseR, ampRatio = 0.125, steps = 220) {
    const amp = baseR * ampRatio;
    cr.newPath();
    for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const r = baseR + amp * Math.cos(4 * theta + Math.PI);
        const x = cx + r * Math.cos(theta);
        const y = cy + r * Math.sin(theta);
        if (i === 0) cr.moveTo(x, y);
        else cr.lineTo(x, y);
    }
    cr.closePath();
}

function makeLayout(cr, text, fontFamily, sizePx, weight, letterSpacingPx = 0) {
    const layout = PangoCairo.create_layout(cr);
    const desc = Pango.FontDescription.new();
    desc.set_family(fontFamily);
    desc.set_weight(weight);
    desc.set_absolute_size(sizePx * Pango.SCALE);
    layout.set_font_description(desc);
    layout.set_text(text, -1);
    if (letterSpacingPx !== 0) {
        const attrs = new Pango.AttrList();
        attrs.insert(Pango.attr_letter_spacing_new(Math.round(letterSpacingPx * Pango.SCALE)));
        layout.set_attributes(attrs);
    }
    const [w, h] = layout.get_pixel_size();
    return { layout, w, h };
}

function drawText(cr, text, x, y, fontFamily, sizePx, weight, color, alpha = 1.0, align = "left", letterSpacingPx = 0, shadow = false) {
    if (!text) return { w: 0, h: 0 };
    const { layout, w, h } = makeLayout(cr, text, fontFamily, sizePx, weight, letterSpacingPx);
    let dx = x;
    if (align === "center") dx = x - w / 2;
    else if (align === "right") dx = x - w;
    const dy = y - h / 2;
    if (shadow) {
        cr.save();
        cr.moveTo(dx, dy + Math.max(1.2, sizePx * 0.04));
        cr.setSourceRGBA(0, 0, 0, 0.25);
        PangoCairo.show_layout(cr, layout);
        cr.restore();
    }
    cr.save();
    cr.moveTo(dx, dy);
    setSource(cr, color, alpha);
    PangoCairo.show_layout(cr, layout);
    cr.restore();
    return { w, h };
}

function drawEmoji(cr, emoji, cx, cy, sizePx) {
    const layout = PangoCairo.create_layout(cr);
    const desc = Pango.FontDescription.new();
    desc.set_family("Noto Color Emoji");
    desc.set_absolute_size(sizePx * Pango.SCALE);
    layout.set_font_description(desc);
    layout.set_text(emoji, -1);
    const [w, h] = layout.get_pixel_size();
    cr.save();
    cr.moveTo(cx - w / 2, cy - h / 2);
    PangoCairo.show_layout(cr, layout);
    cr.restore();
    return { w, h };
}

function drawPixel3DSun(cr, cx, cy, r, phase, isHot = false) {
    const rot = phase * 0.28;
    const pulse = 1.0 + Math.sin(phase * 1.4) * 0.032;

    const haloR = r * (isHot ? 1.54 : 1.32) * (1.0 + Math.sin(phase * 1.8) * 0.06);
    const halo = new Cairo.RadialGradient(cx, cy, r * 0.55, cx, cy, haloR);
    if (isHot) {
        halo.addColorStopRGBA(0, 1.0, 0.42, 0.08, 0.36);
        halo.addColorStopRGBA(1, 1.0, 0.42, 0.08, 0.0);
    } else {
        halo.addColorStopRGBA(0, 1.0, 0.74, 0.12, 0.30);
        halo.addColorStopRGBA(1, 1.0, 0.74, 0.12, 0.0);
    }
    cr.newPath();
    cr.arc(cx, cy, haloR, 0, Math.PI * 2);
    cr.setSource(halo);
    cr.fill();

    cr.save();
    cr.translate(cx, cy);
    cr.rotate(rot);
    cr.scale(pulse, pulse);
    scallopPath(cr, 0, 0, r * 0.90, 10, 0.085, 160);
    const grad = new Cairo.RadialGradient(-r * 0.22, -r * 0.24, r * 0.10, 0, 0, r * 1.05);
    if (isHot) {
        grad.addColorStopRGB(0, 1.00, 0.90, 0.22);
        grad.addColorStopRGB(0.62, 1.00, 0.62, 0.05);
        grad.addColorStopRGB(1, 0.92, 0.36, 0.02);
    } else {
        grad.addColorStopRGB(0, 1.00, 0.90, 0.25);
        grad.addColorStopRGB(0.64, 1.00, 0.72, 0.06);
        grad.addColorStopRGB(1, 0.93, 0.55, 0.02);
    }
    cr.setSource(grad);
    cr.fill();
    cr.restore();
}

function drawShadedPillCloud(cr, cx, cy, w, h, topCol, botCol, alpha = 1.0, dropShadow = true) {
    const build = (oy = 0) => {
        const baseY = cy + h * 0.42 + oy;
        const leftR = h * 0.36;
        const rightR = h * 0.44;
        const leftCx = cx - w * 0.48 + leftR;
        const rightCx = cx + w * 0.48 - rightR;
        const domeCx = cx - w * 0.05;
        const domeR = h * 0.56;
        cr.newPath();
        cr.arc(leftCx, baseY - leftR, leftR, Math.PI * 0.5, Math.PI * 1.52);
        cr.arc(domeCx, baseY - domeR * 0.90, domeR, Math.PI * 1.04, Math.PI * 1.94);
        cr.arc(rightCx, baseY - rightR, rightR, Math.PI * 1.46, Math.PI * 0.5);
        cr.closePath();
    };
    if (dropShadow) {
        build(Math.max(1.5, h * 0.06));
        cr.setSourceRGBA(0, 0, 0, 0.10 * alpha);
        cr.fill();
    }
    build(0);
    const g = new Cairo.LinearGradient(cx, cy - h * 0.5, cx, cy + h * 0.5);
    g.addColorStopRGBA(0, topCol[0], topCol[1], topCol[2], alpha);
    g.addColorStopRGBA(1, botCol[0], botCol[1], botCol[2], alpha);
    cr.setSource(g);
    cr.fill();
}

function drawPixel3DMoon(cr, cx, cy, r, phase) {
    const sway = Math.sin(phase * 0.9) * 0.07;
    cr.save();
    cr.translate(cx, cy);
    cr.rotate(sway);

    const halo = new Cairo.RadialGradient(0, 0, r * 0.35, 0, 0, r * 1.45);
    halo.addColorStopRGBA(0, 0.72, 0.84, 1.0, 0.24);
    halo.addColorStopRGBA(1, 0.72, 0.84, 1.0, 0.0);
    cr.newPath(); cr.arc(0, 0, r * 1.45, 0, Math.PI * 2); cr.setSource(halo); cr.fill();

    cr.newPath();
    cr.arc(0, 0, r * 0.90, 0.45, Math.PI * 2 - 0.55);
    cr.arcNegative(r * 0.44, -r * 0.22, r * 0.70, Math.PI * 2 - 0.92, 0.85);
    cr.closePath();
    const g = new Cairo.LinearGradient(-r * 0.6, -r * 0.6, r * 0.6, r * 0.8);
    g.addColorStopRGB(0, 0.85, 0.92, 1.0);
    g.addColorStopRGB(1, 0.62, 0.76, 0.98);
    cr.setSource(g);
    cr.fill();
    cr.restore();
}

function drawOutlinedCloud(cr, cx, cy, w, h, strokeCol, fillCol) {
    const baseY = cy + h * 0.42;
    const leftR = h * 0.36;
    const rightR = h * 0.44;
    const leftCx = cx - w * 0.48 + leftR;
    const rightCx = cx + w * 0.48 - rightR;
    const domeCx = cx - w * 0.05;
    const domeR = h * 0.56;
    cr.newPath();
    cr.arc(leftCx, baseY - leftR, leftR, Math.PI * 0.5, Math.PI * 1.52);
    cr.arc(domeCx, baseY - domeR * 0.90, domeR, Math.PI * 1.04, Math.PI * 1.94);
    cr.arc(rightCx, baseY - rightR, rightR, Math.PI * 1.46, Math.PI * 0.5);
    cr.closePath();
    setSource(cr, fillCol, 1.0);
    cr.fillPreserve();
    cr.setLineWidth(Math.max(2.0, h * 0.11));
    cr.setLineJoin(Cairo.LineJoin.ROUND);
    setSource(cr, strokeCol, 1.0);
    cr.stroke();
}

function drawWeatherIcon(cr, cx, cy, size, iconType, isDay, pal, style, phase, tempC) {
    const isHot = tempC !== null && !isNaN(tempC) && tempC >= 34 && iconType === "clear" && isDay;
    const drift = Math.sin(phase * 1.1) * (size * 0.04);
    const bob = Math.cos(phase * 1.3) * (size * 0.028);

    if (style === "emoji") {
        const em = getTempEmoji(tempC, iconType, isDay);
        cr.save();
        cr.translate(cx + drift * 0.4, cy + bob);
        if (iconType === "clear" && isDay) cr.rotate(Math.sin(phase * 0.9) * 0.08);
        drawEmoji(cr, em, 0, 0, size * 0.86);
        cr.restore();
        return;
    }

    const r = size * 0.42;
    const cTop = pal.isDark ? [0.96, 0.98, 0.97] : [1.0, 1.0, 1.0];
    const cBot = pal.isDark ? [0.76, 0.83, 0.86] : [0.85, 0.90, 0.95];
    const lineCol = pal.isDark ? [0.72, 0.77, 0.80] : [0.44, 0.46, 0.48];
    const lineFill = pal.isDark ? [0.22, 0.25, 0.27] : [1.0, 1.0, 1.0];

    if (iconType === "clear") {
        if (isDay) drawPixel3DSun(cr, cx, cy + bob * 0.6, r * 0.96, phase, isHot);
        else drawPixel3DMoon(cr, cx, cy + bob * 0.6, r * 0.96, phase);
        return;
    }

    if (iconType === "partly") {
        if (isDay) drawPixel3DSun(cr, cx - r * 0.14, cy - r * 0.20 + bob * 0.5, r * 0.66, phase, isHot);
        else drawPixel3DMoon(cr, cx - r * 0.18, cy - r * 0.14 + bob * 0.5, r * 0.82, phase);

        if (style === "line") {
            drawOutlinedCloud(cr, cx + r * 0.08 + drift * 0.7, cy + r * 0.28, size * 0.74, size * 0.44, lineCol, lineFill);
        } else {
            drawShadedPillCloud(cr, cx + r * 0.08 + drift * 0.7, cy + r * 0.28, size * 0.74, size * 0.44, cTop, cBot, 1.0);
        }
        return;
    }

    if (iconType === "cloudy") {
        const backTop = pal.isDark ? [0.58, 0.66, 0.72] : [0.80, 0.86, 0.92];
        const backBot = pal.isDark ? [0.44, 0.52, 0.58] : [0.68, 0.76, 0.84];
        if (style === "line") {
            drawOutlinedCloud(cr, cx + r * 0.16 - drift * 0.6, cy - r * 0.10, size * 0.66, size * 0.36, lineCol, lineFill);
            drawOutlinedCloud(cr, cx - r * 0.06 + drift * 0.7, cy + r * 0.24, size * 0.80, size * 0.44, lineCol, lineFill);
        } else {
            drawShadedPillCloud(cr, cx + r * 0.16 - drift * 0.6, cy - r * 0.12, size * 0.66, size * 0.36, backTop, backBot, 0.95, false);
            drawShadedPillCloud(cr, cx - r * 0.06 + drift * 0.7, cy + r * 0.22, size * 0.82, size * 0.46, cTop, cBot, 1.0);
        }
        return;
    }

    if (iconType === "fog") {
        if (style === "line") drawOutlinedCloud(cr, cx + drift * 0.5, cy - r * 0.18, size * 0.78, size * 0.42, lineCol, lineFill);
        else drawShadedPillCloud(cr, cx + drift * 0.5, cy - r * 0.18, size * 0.78, size * 0.42, cTop, cBot, 0.94);

        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(Math.max(2.4, size * 0.075));
        const fogCol = pal.isDark ? [0.70, 0.78, 0.84] : [0.56, 0.64, 0.72];
        setSource(cr, fogCol, 0.85);
        const shift1 = Math.sin(phase * 1.4) * (size * 0.06);
        const shift2 = Math.cos(phase * 1.1) * (size * 0.06);
        cr.newPath(); cr.moveTo(cx - r * 0.66 + shift1, cy + r * 0.38); cr.lineTo(cx + r * 0.46 + shift1, cy + r * 0.38); cr.stroke();
        cr.newPath(); cr.moveTo(cx - r * 0.38 + shift2, cy + r * 0.70); cr.lineTo(cx + r * 0.66 + shift2, cy + r * 0.70); cr.stroke();
        return;
    }

    if (iconType === "rain") {
        if (style === "line") drawOutlinedCloud(cr, cx + drift * 0.4, cy - r * 0.20, size * 0.80, size * 0.44, lineCol, lineFill);
        else drawShadedPillCloud(cr, cx + drift * 0.4, cy - r * 0.20, size * 0.80, size * 0.44, cTop, cBot, 1.0);

        const dropCol = [0.22, 0.58, 0.96];
        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(Math.max(2.2, size * 0.075));
        for (let i = 0; i < 3; i++) {
            const prog = (phase * 0.95 + i * 0.33) % 1.0;
            const dx = cx + (i - 1) * r * 0.38 - prog * r * 0.14;
            const dy = cy + r * 0.26 + prog * r * 0.50;
            setSource(cr, dropCol, Math.sin(prog * Math.PI));
            cr.newPath();
            cr.moveTo(dx, dy);
            cr.lineTo(dx - r * 0.08, dy + r * 0.22);
            cr.stroke();
        }
        return;
    }

    if (iconType === "storm") {
        const sTop = pal.isDark ? [0.56, 0.62, 0.70] : [0.70, 0.76, 0.84];
        const sBot = pal.isDark ? [0.36, 0.42, 0.50] : [0.50, 0.58, 0.68];
        if (style === "line") drawOutlinedCloud(cr, cx + drift * 0.4, cy - r * 0.24, size * 0.80, size * 0.42, lineCol, lineFill);
        else drawShadedPillCloud(cr, cx + drift * 0.4, cy - r * 0.24, size * 0.80, size * 0.42, sTop, sBot, 1.0);

        const flash = (Math.sin(phase * 3.8) > 0.70) ? 1.0 : 0.72;
        cr.newPath();
        cr.moveTo(cx + r * 0.12, cy + r * 0.10);
        cr.lineTo(cx - r * 0.20, cy + r * 0.48);
        cr.lineTo(cx + r * 0.04, cy + r * 0.48);
        cr.lineTo(cx - r * 0.12, cy + r * 0.90);
        cr.lineTo(cx + r * 0.28, cy + r * 0.38);
        cr.lineTo(cx + r * 0.04, cy + r * 0.38);
        cr.closePath();
        setSource(cr, [1.0, 0.72, 0.08], flash);
        cr.fill();

        const prog = (phase * 1.1) % 1.0;
        setSource(cr, [0.22, 0.62, 0.98], Math.sin(prog * Math.PI));
        cr.newPath();
        cr.arc(cx - r * 0.46, cy + r * 0.30 + prog * r * 0.42, r * 0.10, 0, Math.PI * 2);
        cr.fill();
        return;
    }

    if (iconType === "snow") {
        if (style === "line") drawOutlinedCloud(cr, cx + drift * 0.4, cy - r * 0.20, size * 0.80, size * 0.44, lineCol, lineFill);
        else drawShadedPillCloud(cr, cx + drift * 0.4, cy - r * 0.20, size * 0.80, size * 0.44, cTop, cBot, 1.0);

        const flakeCol = pal.isDark ? [0.80, 0.92, 1.0] : [0.38, 0.68, 0.92];
        for (let i = 0; i < 3; i++) {
            const prog = (phase * 0.45 + i * 0.33) % 1.0;
            const fx = cx + (i - 1) * r * 0.38 + Math.sin(phase * 2.2 + i * 2) * r * 0.10;
            const fy = cy + r * 0.26 + prog * r * 0.56;
            setSource(cr, flakeCol, Math.sin(prog * Math.PI));
            cr.newPath();
            cr.arc(fx, fy, r * 0.12, 0, Math.PI * 2);
            cr.fill();
        }
        return;
    }

    drawPixel3DSun(cr, cx, cy, r * 0.92, phase, isHot);
}

function drawAmbientWeatherAnimation(cr, w, h, iconType, isDay, tempC, pal, phase) {
    const isHot = tempC !== null && !isNaN(tempC) && tempC >= 34;
    const isCold = tempC !== null && !isNaN(tempC) && tempC <= 8;

    cr.save();
    if (iconType === "rain" || iconType === "storm") {
        const dropCol = pal.isDark ? [0.58, 0.82, 1.0] : [0.22, 0.56, 0.88];
        const count = iconType === "storm" ? 12 : 8;
        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(1.6);
        for (let i = 0; i < count; i++) {
            const seed = (i * 0.6180339) % 1.0;
            const prog = (phase * 0.55 + seed * 3.1) % 1.0;
            const rx = ((seed * w * 1.15) - prog * 28 + w) % (w + 20) - 10;
            const ry = prog * (h + 26) - 13;
            const alpha = Math.sin(prog * Math.PI) * (pal.isDark ? 0.28 : 0.22);
            setSource(cr, dropCol, alpha);
            cr.newPath();
            cr.moveTo(rx, ry);
            cr.lineTo(rx - 4, ry + 13);
            cr.stroke();
        }
        if (iconType === "storm" && Math.sin(phase * 3.8) > 0.82) {
            cr.setSourceRGBA(1.0, 0.94, 0.62, pal.isDark ? 0.16 : 0.20);
            cr.paint();
        }
    } else if (iconType === "snow" || isCold) {
        const flakeCol = pal.isDark ? [0.84, 0.93, 1.0] : [0.42, 0.68, 0.92];
        const count = iconType === "snow" ? 12 : 7;
        for (let i = 0; i < count; i++) {
            const seed = (i * 0.37123) % 1.0;
            const prog = (phase * (iconType === "snow" ? 0.18 : 0.12) + seed * 2.7) % 1.0;
            const sx = seed * w + Math.sin(phase * 1.1 + i * 1.9) * 14;
            const sy = prog * (h + 16) - 8;
            const alpha = Math.sin(prog * Math.PI) * (pal.isDark ? 0.34 : 0.26);
            setSource(cr, flakeCol, alpha);
            cr.newPath();
            cr.arc(sx, sy, (i % 3 === 0) ? 2.8 : 1.9, 0, Math.PI * 2);
            cr.fill();
        }
    } else if (isHot || (iconType === "clear" && isDay)) {
        const ringCol = isHot ? [1.0, 0.50, 0.12] : [1.0, 0.78, 0.22];
        const count = isHot ? 3 : 2;
        for (let i = 0; i < count; i++) {
            const prog = (phase * 0.22 + i / count) % 1.0;
            const rad = 22 + prog * Math.max(w, h) * 0.58;
            const alpha = (1.0 - prog) * (isHot ? 0.14 : 0.08);
            cr.newPath();
            cr.arc(w * 0.28, h * 0.62, rad, 0, Math.PI * 2);
            cr.setLineWidth(isHot ? 2.2 : 1.5);
            setSource(cr, ringCol, alpha);
            cr.stroke();
        }
    } else if (!isDay) {
        const starCol = pal.isDark ? [0.88, 0.93, 1.0] : [0.35, 0.48, 0.78];
        const spots = [[0.18, 0.22], [0.82, 0.18], [0.76, 0.72], [0.22, 0.80], [0.56, 0.14]];
        for (let i = 0; i < spots.length; i++) {
            const tw = 0.20 + 0.55 * (0.5 + 0.5 * Math.sin(phase * 1.9 + i * 2.3));
            setSource(cr, starCol, tw * (pal.isDark ? 0.45 : 0.28));
            cr.newPath();
            cr.arc(spots[i][0] * w, spots[i][1] * h, (i % 2 === 0) ? 2.1 : 1.4, 0, Math.PI * 2);
            cr.fill();
        }
    } else if (iconType === "fog") {
        const mistCol = pal.isDark ? [0.80, 0.86, 0.90] : [0.64, 0.72, 0.78];
        for (let i = 0; i < 3; i++) {
            const mx = Math.sin(phase * 0.45 + i * 1.8) * 18;
            const my = h * (0.30 + i * 0.22);
            roundedRectPath(cr, w * 0.08 + mx, my, w * 0.68, 12, 6);
            setSource(cr, mistCol, 0.10);
            cr.fill();
        }
    }
    cr.restore();
}

function drawRefreshGlyph(cr, cx, cy, r, color) {
    cr.save();
    cr.setLineWidth(2.0);
    cr.setLineCap(Cairo.LineCap.ROUND);
    setSource(cr, color, 0.92);
    cr.newPath();
    cr.arc(cx, cy, r, -Math.PI * 0.30, Math.PI * 1.35);
    cr.stroke();
    const a = -Math.PI * 0.30;
    const ax = cx + Math.cos(a) * r;
    const ay = cy + Math.sin(a) * r;
    cr.save();
    cr.translate(ax, ay);
    cr.rotate(a + Math.PI * 0.55);
    cr.newPath();
    cr.moveTo(0, -3.5);
    cr.lineTo(3.8, 2.2);
    cr.lineTo(-3.6, 2.2);
    cr.closePath();
    cr.fill();
    cr.restore();
    cr.restore();
}

function drawArcGauge(cr, cx, cy, r, thickness, ratio, accentColor, trackColor) {
    const startA = Math.PI * 0.78;
    const sweep = Math.PI * 1.44;
    const clamped = Math.max(0.03, Math.min(1, ratio));
    cr.setLineCap(Cairo.LineCap.ROUND);
    cr.setLineWidth(thickness);
    cr.newPath(); cr.arc(cx, cy, r, startA, startA + sweep); setSource(cr, trackColor, 0.85); cr.stroke();
    cr.newPath(); cr.arc(cx, cy, r, startA, startA + sweep * clamped); setSource(cr, accentColor, 1.0); cr.stroke();
}

function formatHourShort(isoStr) {
    try {
        const parts = isoStr.split("T");
        const hh = parseInt(parts[1].split(":")[0], 10);
        if (isNaN(hh)) return isoStr;
        const suffix = hh >= 12 ? "PM" : "AM";
        const h12 = (hh % 12) || 12;
        return `${h12}${suffix}`;
    } catch (e) {
        return "";
    }
}

function formatTime12h(isoStr) {
    try {
        const parts = isoStr.split("T");
        const [hhStr, mmStr] = parts[1].split(":");
        const hh = parseInt(hhStr, 10);
        if (isNaN(hh)) return "";
        const suffix = hh >= 12 ? "PM" : "AM";
        const h12 = (hh % 12) || 12;
        return `${h12}:${mmStr} ${suffix}`;
    } catch (e) {
        return "";
    }
}

function formatDayName(isoDate) {
    try {
        const [y, m, d] = isoDate.split("-").map((n) => parseInt(n, 10));
        const dt = new Date(y, m - 1, d);
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        return days[dt.getDay()] || isoDate;
    } catch (e) {
        return isoDate;
    }
}

class PixelTemperatureDesklet extends Desklet.Desklet {
    constructor(metadata, desklet_id) {
        super(metadata, desklet_id);

        this._destroyed = false;
        this._weatherTimerId = 0;
        this._animTimerId = 0;
        this._animPhase = 0;
        this._cancellableWx = null;
        this._cancellableAqi = null;
        this._httpSession = new Soup.Session({ timeout: 14 });
        this._refreshBtnRect = null;

        this._cachePath = GLib.build_filenamev([
            GLib.get_user_cache_dir(),
            "pixel-weather-v3.json"
        ]);

        this._weather = null;
        this._aqi = null;
        this._weatherStatus = "Loading…";

        this._themeWatcher = new SystemThemeWatcher(() => {
            if (!this._destroyed && this.colorMode === "auto") {
                this._canvas.queue_repaint();
            }
        });

        this.settings = new Settings.DeskletSettings(this, metadata.uuid, desklet_id);
        // Default to the inclined Pixel Pebble (matches your screenshot)
        this.settings.bind("widget-style", "widgetStyle", () => this._onSettingsChanged(false));
        this.settings.bind("pebble-tilt", "pebbleTilt", () => this._onSettingsChanged(false));
        this.settings.bind("unit", "unit", () => this._onSettingsChanged(false));
        this.settings.bind("show-unit-letter", "showUnitLetter", () => this._onSettingsChanged(false));
        this.settings.bind("icon-style", "iconStyle", () => this._onSettingsChanged(false));
        this.settings.bind("enable-animations", "enableAnimations", () => this._scheduleAnimation());
        this.settings.bind("show-emoji-badge", "showEmojiBadge", () => this._onSettingsChanged(false));
        this.settings.bind("show-aqi", "showAqi", () => this._onSettingsChanged(true));
        this.settings.bind("color-mode", "colorMode", () => this._onSettingsChanged(false));
        this.settings.bind("color-theme", "colorTheme", () => this._onSettingsChanged(false));
        this.settings.bind("surface-style", "surfaceStyle", () => this._onSettingsChanged(false));
        this.settings.bind("surface-opacity", "surfaceOpacity", () => this._onSettingsChanged(false));
        this.settings.bind("widget-scale", "widgetScale", () => this._onSettingsChanged(false));
        this.settings.bind("font-family", "fontFamily", () => this._onSettingsChanged(false));
        this.settings.bind("show-shadow", "showShadow", () => this._onSettingsChanged(false));
        this.settings.bind("location-preset", "locationPreset", () => this._onSettingsChanged(true));
        this.settings.bind("weather-city", "weatherCity", () => this._onSettingsChanged(true));
        this.settings.bind("manual-lat", "manualLat", () => this._onSettingsChanged(true));
        this.settings.bind("manual-lon", "manualLon", () => this._onSettingsChanged(true));
        this.settings.bind("weather-refresh-min", "weatherRefreshMin", () => this._scheduleWeather());

        this._container = new St.Bin({ style_class: "pixel-temp-container" });
        this._canvas = new St.DrawingArea();
        this._canvas.connect("repaint", (area) => this._onRepaint(area));
        this._container.set_child(this._canvas);
        this.setContent(this._container);

        this._menu.addAction(_("Refresh Weather & AQI Now"), () => this._refreshWeather());
        this._menu.addAction(_("Toggle Pebble Lean (Incline / Decline)"), () => {
            this.pebbleTilt = this.pebbleTilt === "decline" ? "incline" : "decline";
            this._canvas.queue_repaint();
        });
        this._menu.addAction(_("Next Shape"), () => this._cycleStyle());
        this._menu.addAction(_("Next Icon Style (3D / Line / Emoji)"), () => this._cycleIconStyle());
        this._menu.addAction(_("Next Palette"), () => this._cyclePalette());
        this._menu.addAction(_("Cycle Unit (°C / °F / Both)"), () => this._cycleUnit());
        this._menu.addAction(_("Cycle Mode (Auto / Light / Dark)"), () => this._cycleColorMode());
        this._menu.addAction(_("Toggle Animations"), () => {
            this.enableAnimations = !this.enableAnimations;
            this._scheduleAnimation();
        });

        this._loadWeatherCache();
    }

    _cycleStyle() {
        const order = [
            "pebble", "pebble-decline", "forecast-compact", "forecast-full",
            "sun-rain-card", "aqi-card", "pill", "scallop", "clover"
        ];
        this.widgetStyle = order[(order.indexOf(this.widgetStyle) + 1) % order.length];
        this._onSettingsChanged(false);
    }

    _cycleIconStyle() {
        const order = ["pixel3d", "line", "emoji"];
        this.iconStyle = order[(order.indexOf(this.iconStyle) + 1) % order.length];
        this._canvas.queue_repaint();
    }

    _cyclePalette() {
        const order = ["peach", "lemongrass", "cream", "ocean", "sage", "lavender", "mono"];
        this.colorTheme = order[(order.indexOf(this.colorTheme) + 1) % order.length];
        this._canvas.queue_repaint();
    }

    _cycleUnit() {
        const order = ["C", "F", "both"];
        this.unit = order[(order.indexOf(this.unit) + 1) % order.length];
        this._canvas.queue_repaint();
    }

    _cycleColorMode() {
        const order = ["auto", "light", "dark"];
        this.colorMode = order[(order.indexOf(this.colorMode) + 1) % order.length];
        this._canvas.queue_repaint();
    }

    on_desklet_clicked(event) {
        if (this._refreshBtnRect && event && typeof event.get_coords === "function") {
            try {
                const [ex, ey] = event.get_coords();
                const [ax, ay] = this._canvas.get_transformed_position();
                const scale = Math.max(0.6, Math.min(2.0, Number(this.widgetScale) || 1.0));
                const lx = (ex - ax) / scale;
                const ly = (ey - ay) / scale;
                const r = this._refreshBtnRect;
                if (lx >= r.x && lx <= r.x + r.w && ly >= r.y && ly <= r.y + r.h) {
                    this._refreshWeather();
                    return;
                }
            } catch (e) {}
        }
        this._refreshWeather();
    }

    _isDark() {
        if (this.colorMode === "dark") return true;
        if (this.colorMode === "light") return false;
        return this._themeWatcher ? this._themeWatcher.isDark() : false;
    }

    _getBaseSize() {
        switch (this.widgetStyle) {
            case "forecast-compact": return { w: 364, h: 196 };
            case "forecast-full": return { w: 400, h: 422 };
            case "sun-rain-card": return { w: 354, h: 194 };
            case "aqi-card": return { w: 344, h: 188 };
            case "pill": return { w: 344, h: 118 };
            case "scallop": return { w: 226, h: 226 };
            case "clover": return { w: 226, h: 226 };
            case "pebble-decline":
            case "pebble":
            default: return { w: 240, h: 256 };
        }
    }

    _updateCanvasSize() {
        const scale = Math.max(0.6, Math.min(2.0, Number(this.widgetScale) || 1.0));
        const base = this._getBaseSize();
        const w = Math.round(base.w * scale);
        const h = Math.round(base.h * scale);
        this._canvas.set_size(w, h);
        this._canvas.set_surface_size(w, h);
    }

    _onSettingsChanged(refreshData = false) {
        if (this._destroyed) return;
        this._updateCanvasSize();
        this._scheduleAnimation();
        if (refreshData) {
            this._refreshWeather();
            this._scheduleWeather();
        }
        this._canvas.queue_repaint();
    }

    on_desklet_added_to_desktop() {
        this._updateCanvasSize();
        this._refreshWeather();
        this._scheduleWeather();
        this._scheduleAnimation();
    }

    on_desklet_removed() {
        this._destroyed = true;
        if (this._weatherTimerId) { Mainloop.source_remove(this._weatherTimerId); this._weatherTimerId = 0; }
        if (this._animTimerId) { Mainloop.source_remove(this._animTimerId); this._animTimerId = 0; }
        if (this._cancellableWx) { this._cancellableWx.cancel(); this._cancellableWx = null; }
        if (this._cancellableAqi) { this._cancellableAqi.cancel(); this._cancellableAqi = null; }
        if (this._themeWatcher) { this._themeWatcher.destroy(); this._themeWatcher = null; }
        if (this.settings) this.settings.finalize();
    }

    _scheduleAnimation() {
        if (this._animTimerId) { Mainloop.source_remove(this._animTimerId); this._animTimerId = 0; }
        if (this._destroyed || !this.enableAnimations) return;
        this._animTimerId = Mainloop.timeout_add(80, () => {
            if (this._destroyed || !this.enableAnimations) return false;
            this._animPhase += 0.085;
            this._canvas.queue_repaint();
            return true;
        });
    }

    _scheduleWeather() {
        if (this._weatherTimerId) { Mainloop.source_remove(this._weatherTimerId); this._weatherTimerId = 0; }
        if (this._destroyed) return;
        const mins = Math.max(5, Math.min(120, Number(this.weatherRefreshMin) || 10));
        this._weatherTimerId = Mainloop.timeout_add_seconds(mins * 60, () => {
            if (this._destroyed) return false;
            this._refreshWeather();
            return true;
        });
    }

    _resolveTargetLocation() {
        const preset = this.locationPreset || "auto_ip";
        if (preset === "custom_coords") {
            const lat = parseFloat(this.manualLat);
            const lon = parseFloat(this.manualLon);
            if (!isNaN(lat) && !isNaN(lon)) {
                const label = (this.weatherCity || "").trim() || `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
                return { name: label, sub: "", lat, lon };
            }
            return null;
        }
        return null;
    }

    _loadWeatherCache() {
        try {
            const raw = readFileText(this._cachePath);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.weather) return;
            const target = this._resolveTargetLocation();
            if (target && (Math.abs(parsed.weather.lat - target.lat) > 0.05 || Math.abs(parsed.weather.lon - target.lon) > 0.05)) {
                return;
            }
            this._weather = parsed.weather;
            this._aqi = parsed.aqi || null;
        } catch (e) {}
    }

    _saveWeatherCache() {
        try {
            GLib.file_set_contents(this._cachePath, JSON.stringify({
                weather: this._weather,
                aqi: this._aqi
            }));
        } catch (e) {}
    }

    _httpGetJson(url, cancellable, callback) {
        if (this._destroyed) return;
        const msg = Soup.Message.new("GET", url);
        msg.get_request_headers().append("User-Agent", "PixelWeatherDesklet/3.0");
        this._httpSession.send_and_read_async(msg, GLib.PRIORITY_DEFAULT, cancellable, (session, res) => {
            if (this._destroyed) return;
            try {
                const bytes = session.send_and_read_finish(res);
                if (msg.get_status() !== Soup.Status.OK) {
                    callback(null, `HTTP ${msg.get_status()}`);
                    return;
                }
                callback(JSON.parse(TEXT_DECODER.decode(bytes.get_data())), null);
            } catch (e) {
                callback(null, String(e));
            }
        });
    }

    _refreshWeather() {
        if (this._destroyed) return;
        if (this._cancellableWx) this._cancellableWx.cancel();
        if (this._cancellableAqi) this._cancellableAqi.cancel();
        this._cancellableWx = new Gio.Cancellable();
        this._cancellableAqi = new Gio.Cancellable();

        const fixed = this._resolveTargetLocation();
        if (fixed) {
            this._fetchForecastAndAqi(fixed.lat, fixed.lon, fixed.name, fixed.sub);
            return;
        }

        const preset = this.locationPreset;
        if (preset === "custom_city") {
            const city = (this.weatherCity || "").trim();
            if (!city) {
                this._weatherStatus = "Set a city";
                this._canvas.queue_repaint();
                return;
            }
            const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
            this._weatherStatus = "Locating…";
            this._httpGetJson(url, this._cancellableWx, (data, err) => {
                if (err || !data || !data.results || !data.results.length) {
                    this._weatherStatus = "City not found";
                    this._canvas.queue_repaint();
                    return;
                }
                const r = data.results[0];
                this._fetchForecastAndAqi(r.latitude, r.longitude, r.name || city, r.admin1 || r.country || "");
            });
            return;
        }

        this._weatherStatus = "Locating…";
        this._httpGetJson("https://ipwho.is/", this._cancellableWx, (data, err) => {
            if (err || !data || !data.success || typeof data.latitude !== "number") {
                this._weatherStatus = "Offline";
                this._canvas.queue_repaint();
                return;
            }
            this._fetchForecastAndAqi(data.latitude, data.longitude, data.city || "Local", data.region || "");
        });
    }

    _fetchForecastAndAqi(lat, lon, cityName, subLabel) {
        const tzParam = "auto";
        const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
            + `&models=best_match`
            + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,is_day`
            + `&hourly=temperature_2m,weather_code,precipitation_probability,is_day`
            + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset`
            + `&forecast_days=4&timezone=${tzParam}&temperature_unit=celsius`;

        this._httpGetJson(wxUrl, this._cancellableWx, (data, err) => {
            if (err || !data || !data.current) {
                this._weatherStatus = "Offline";
                this._canvas.queue_repaint();
                return;
            }
            const cur = data.current;
            const daily = data.daily || {};
            const hourly = data.hourly || {};
            const isDay = cur.is_day !== 0;
            const meta = getWmoMeta(cur.weather_code, isDay);

            const nextHours = [];
            let nextRainWindow = "No rain expected";
            if (Array.isArray(hourly.time)) {
                const curTimeStr = cur.time || "";
                let startIdx = hourly.time.findIndex((t) => t > curTimeStr);
                if (startIdx < 0) startIdx = 0;

                for (let j = startIdx; j < Math.min(hourly.time.length, startIdx + 12); j++) {
                    const rp = Array.isArray(hourly.precipitation_probability) ? hourly.precipitation_probability[j] : 0;
                    if (rp >= 30) {
                        nextRainWindow = `${rp}% rain at ${formatHourShort(hourly.time[j])}`;
                        break;
                    }
                }

                for (let i = startIdx; i < Math.min(hourly.time.length, startIdx + 5); i++) {
                    const hIsDay = Array.isArray(hourly.is_day) ? hourly.is_day[i] !== 0 : isDay;
                    const hMeta = getWmoMeta(hourly.weather_code[i], hIsDay);
                    nextHours.push({
                        label: formatHourShort(hourly.time[i]),
                        tempC: hourly.temperature_2m[i],
                        icon: hMeta.icon,
                        isDay: hIsDay,
                        rainPct: Array.isArray(hourly.precipitation_probability) ? hourly.precipitation_probability[i] : 0
                    });
                }
            }

            const nextDays = [];
            if (Array.isArray(daily.time)) {
                for (let i = 1; i < Math.min(daily.time.length, 4); i++) {
                    const dMeta = getWmoMeta(daily.weather_code[i], true);
                    nextDays.push({
                        label: i === 1 ? "Tomorrow" : formatDayName(daily.time[i]),
                        highC: daily.temperature_2m_max[i],
                        lowC: daily.temperature_2m_min[i],
                        icon: dMeta.icon,
                        rainPct: Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max[i] : 0
                    });
                }
            }

            const sunriseStr = Array.isArray(daily.sunrise) && daily.sunrise[0] ? formatTime12h(daily.sunrise[0]) : "—";
            const sunsetStr = Array.isArray(daily.sunset) && daily.sunset[0] ? formatTime12h(daily.sunset[0]) : "—";
            const nowStr = GLib.DateTime.new_now_local().format("%-I:%M %p") || "";

            this._weather = {
                lat, lon,
                city: cityName,
                sub: subLabel,
                tempC: cur.temperature_2m,
                feelsC: cur.apparent_temperature,
                humidity: cur.relative_humidity_2m,
                windKmh: cur.wind_speed_10m,
                pressure: cur.pressure_msl,
                uvMax: Array.isArray(daily.uv_index_max) ? daily.uv_index_max[0] : null,
                rainPctNow: nextHours.length ? nextHours[0].rainPct : 0,
                rainPctMax: Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0,
                nextRainWindow,
                sunriseStr,
                sunsetStr,
                isDay,
                code: cur.weather_code,
                label: meta.label,
                icon: meta.icon,
                emoji: getTempEmoji(cur.temperature_2m, meta.icon, isDay, cur.weather_code),
                highC: Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max[0] : cur.temperature_2m,
                lowC: Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min[0] : cur.temperature_2m,
                hourly: nextHours,
                daily: nextDays,
                updatedStr: nowStr,
                updatedAt: Date.now()
            };
            this._weatherStatus = meta.label;
            this._saveWeatherCache();
            this._canvas.queue_repaint();
        });

        if (this.showAqi) {
            const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}`
                + `&current=us_aqi,european_aqi,pm2_5,pm10&timezone=${tzParam}`;
            this._httpGetJson(aqiUrl, this._cancellableAqi, (data, err) => {
                if (err || !data || !data.current) return;
                const c = data.current;
                this._aqi = {
                    usAqi: typeof c.us_aqi === "number" ? Math.round(c.us_aqi) : null,
                    euAqi: typeof c.european_aqi === "number" ? Math.round(c.european_aqi) : null,
                    pm25: typeof c.pm2_5 === "number" ? c.pm2_5 : null,
                    pm10: typeof c.pm10 === "number" ? c.pm10 : null
                };
                this._saveWeatherCache();
                this._canvas.queue_repaint();
            });
        }
    }

    _formatTemp(tempC, forceCompact = false) {
        if (tempC === null || tempC === undefined || isNaN(tempC)) return "--°";
        const c = Math.round(tempC);
        const f = Math.round((tempC * 9 / 5) + 32);
        if (this.unit === "F") return this.showUnitLetter ? `${f}°F` : `${f}°`;
        if (this.unit === "both") {
            return forceCompact ? `${c}°` : `${c}°C / ${f}°F`;
        }
        return this.showUnitLetter ? `${c}°C` : `${c}°`;
    }

    _formatAltTemp(tempC) {
        if (tempC === null || tempC === undefined || isNaN(tempC)) return "";
        if (this.unit !== "both") return "";
        return `${Math.round((tempC * 9 / 5) + 32)}°F`;
    }

    _getPalette() {
        const entry = PALETTES[this.colorTheme] || PALETTES.peach;
        return this._isDark() ? entry.dark : entry.light;
    }

    _getSurfaceAlpha() {
        const op = Math.max(0.2, Math.min(1.0, (Number(this.surfaceOpacity) || 98) / 100));
        return this.surfaceStyle === "translucent" ? Math.min(op, 0.74) : op;
    }

    _drawSurfaceWithAnim(cr, w, h, drawPathFn, pal, animMeta) {
        const alpha = this._getSurfaceAlpha();
        if (this.surfaceStyle !== "minimal") {
            if (this.showShadow) {
                for (const l of [{ dy: 5, a: 0.07, p: 4 }, { dy: 3, a: 0.08, p: 2 }, { dy: 1.5, a: 0.06, p: 0 }]) {
                    cr.save();
                    cr.translate(0, l.dy);
                    drawPathFn(cr, l.p);
                    cr.setSourceRGBA(0, 0, 0, l.a * alpha);
                    cr.fill();
                    cr.restore();
                }
            }
            drawPathFn(cr, 0);
            setSource(cr, pal.surface, alpha);
            cr.fill();

            if (this.enableAnimations && animMeta) {
                cr.save();
                drawPathFn(cr, 0);
                cr.clip();
                drawAmbientWeatherAnimation(cr, w, h, animMeta.icon, animMeta.isDay, animMeta.tempC, pal, this._animPhase);
                cr.restore();
            }

            if (this.surfaceStyle === "translucent") {
                drawPathFn(cr, 0);
                cr.setLineWidth(1.4);
                setSource(cr, pal.isDark ? [1, 1, 1] : pal.outline, pal.isDark ? 0.16 : 0.45);
                cr.stroke();
            }
        }
    }

    _drawAqiPill(cr, x, y, font, pal, align = "left", isMinimal = false) {
        if (!this.showAqi || !this._aqi || this._aqi.usAqi === null) return 0;
        const info = getAqiInfo(this._aqi.usAqi, pal.isDark);
        const text = `AQI ${this._aqi.usAqi} · ${info.label}`;
        const { layout, w: tw, h: th } = makeLayout(cr, text, font, 10, Pango.Weight.BOLD, 0.3);
        const pw = tw + 22;
        const ph = th + 6;
        let px = x;
        if (align === "right") px = x - pw;
        else if (align === "center") px = x - pw / 2;
        if (!isMinimal) {
            roundedRectPath(cr, px, y - ph / 2, pw, ph, ph / 2);
            setSource(cr, info.color, pal.isDark ? 0.22 : 0.16);
            cr.fill();
        }
        cr.newPath(); cr.arc(px + 9, y, 3.2, 0, Math.PI * 2); setSource(cr, info.color, 1.0); cr.fill();
        cr.moveTo(px + 16, y - th / 2);
        setSource(cr, isMinimal ? [1, 1, 1] : info.color, 1.0);
        PangoCairo.show_layout(cr, layout);
        return pw;
    }

    _onRepaint(area) {
        const cr = area.get_context();
        try {
            this._refreshBtnRect = null;
            cr.setOperator(Cairo.Operator.CLEAR);
            cr.paint();
            cr.setOperator(Cairo.Operator.OVER);

            const [surfW, surfH] = area.get_surface_size();
            const base = this._getBaseSize();
            const scale = Math.min(surfW / base.w, surfH / base.h);
            cr.scale(scale, scale);

            const font = this.fontFamily || "Montserrat";
            const wx = this._weather;
            const pal = this._getPalette();
            const animMeta = wx ? { icon: wx.icon, isDay: wx.isDay, tempC: wx.tempC } : null;

            switch (this.widgetStyle) {
                case "pebble-decline":
                    this._drawPebble(cr, base.w, base.h, pal, font, animMeta, true);
                    break;
                case "forecast-compact":
                    this._drawForecastCompact(cr, base.w, base.h, pal, font, animMeta);
                    break;
                case "forecast-full":
                    this._drawForecastFull(cr, base.w, base.h, pal, font, animMeta);
                    break;
                case "sun-rain-card":
                    this._drawSunRainCard(cr, base.w, base.h, pal, font, animMeta);
                    break;
                case "aqi-card":
                    this._drawAqiCard(cr, base.w, base.h, pal, font, animMeta);
                    break;
                case "pill":
                    this._drawPill(cr, base.w, base.h, pal, font, animMeta);
                    break;
                case "scallop":
                    this._drawOrganicBadge(cr, base.w, base.h, pal, font, "scallop", animMeta);
                    break;
                case "clover":
                    this._drawOrganicBadge(cr, base.w, base.h, pal, font, "clover", animMeta);
                    break;
                case "pebble":
                default:
                    this._drawPebble(cr, base.w, base.h, pal, font, animMeta, this.pebbleTilt === "decline");
                    break;
            }
        } catch (e) {
            global.logError(`[pixel-weather] repaint error: ${e}`);
        } finally {
            cr.$dispose();
        }
    }

    // 1. Google Pixel Weather Pebble — incline (↗) and decline (↘)
    _drawPebble(cr, w, h, pal, font, animMeta, isDecline = false) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const isMinimal = this.surfaceStyle === "minimal";
        const tilt = isDecline ? 0.82 : -0.84;

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            pixelWeatherPebblePath(ctx, cx, cy, 110 + pad, 92 + pad, tilt, 220);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const wx = this._weather;
        const tStr = wx ? this._formatTemp(wx.tempC, true) : "--°";

        if (isDecline) {
            // Decline pebble: numeral upper-center, icon lower-left
            drawText(cr, tStr, cx + 10, cy - 28, font, 70, Pango.Weight.SEMIBOLD, ink, 1.0, "center", -3.0, isMinimal);
            drawWeatherIcon(cr, cx - 28, cy + 36, 74, wx ? wx.icon : "partly", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        } else {
            // Incline pebble: numeral right-of-center, icon lower-left (matches reference)
            drawText(cr, tStr, cx + 20, cy - 26, font, 74, Pango.Weight.SEMIBOLD, ink, 1.0, "center", -3.5, isMinimal);
            drawWeatherIcon(cr, cx - 36, cy + 40, 82, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        }

        const alt = wx ? this._formatAltTemp(wx.tempC) : "";
        if (alt) {
            drawText(cr, alt, cx + 38, cy + 30, font, 14, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : pal.onSurfaceVar, 0.92, "center", 0, isMinimal);
        } else if (this.showAqi && this._aqi && this._aqi.usAqi !== null) {
            const ai = getAqiInfo(this._aqi.usAqi, pal.isDark);
            drawText(cr, `AQI ${this._aqi.usAqi}`, cx + 34, cy + 56, font, 9.8, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : ai.color, 0.95, "center", 0.3, isMinimal);
        }
    }

    // 2. Compact 4x2 Forecast Card
    _drawForecastCompact(cr, w, h, pal, font, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const cw = 336;
        const ch = 168;
        const x0 = cx - cw / 2;
        const y0 = cy - ch / 2;
        const isMinimal = this.surfaceStyle === "minimal";

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            roundedRectPath(ctx, x0 - pad, y0 - pad, cw + pad * 2, ch + pad * 2, 30 + pad * 0.3);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;
        const wx = this._weather;

        drawWeatherIcon(cr, x0 + 38, y0 + 36, 44, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        if (this.showAqi && this._aqi && this._aqi.usAqi !== null) {
            this._drawAqiPill(cr, x0 + 70, y0 + 36, font, pal, "left", isMinimal);
        }

        const cityTxt = wx ? wx.city : (this._resolveTargetLocation() ? this._resolveTargetLocation().name : "Weather");
        const condTxt = wx ? `${wx.label}${this.showEmojiBadge && this.iconStyle !== "emoji" ? " " + wx.emoji : ""}` : this._weatherStatus;
        drawText(cr, cityTxt, x0 + cw - 22, y0 + 26, font, 13, Pango.Weight.MEDIUM, muted, 0.95, "right", 0.1, isMinimal);
        drawText(cr, condTxt, x0 + cw - 22, y0 + 48, font, 17.5, Pango.Weight.SEMIBOLD, ink, 1.0, "right", -0.2, isMinimal);

        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", x0 + 22, y0 + 102, font, 52, Pango.Weight.SEMIBOLD, ink, 1.0, "left", -2, isMinimal);
        const hlTxt = wx ? `${this._formatTemp(wx.highC, true)}  ${this._formatTemp(wx.lowC, true)}` : "";
        const alt = wx ? this._formatAltTemp(wx.tempC) : "";
        drawText(cr, alt ? `${hlTxt} · ${alt}` : hlTxt, x0 + 24, y0 + 144, font, 12.2, Pango.Weight.SEMIBOLD, muted, 0.94, "left", 0.1, isMinimal);

        const hours = (wx && Array.isArray(wx.hourly)) ? wx.hourly.slice(0, 3) : [];
        const startX = x0 + cw - 126;
        for (let i = 0; i < hours.length; i++) {
            const hx = startX + i * 50;
            const hr = hours[i];
            drawText(cr, this._formatTemp(hr.tempC, true), hx, y0 + 88, font, 13, Pango.Weight.SEMIBOLD, ink, 0.95, "center", -0.2, isMinimal);
            drawWeatherIcon(cr, hx, y0 + 116, 30, hr.icon, hr.isDay, pal, this.iconStyle, this._animPhase + i * 0.6, hr.tempC);
            drawText(cr, hr.label, hx, y0 + 144, font, 10.5, Pango.Weight.SEMIBOLD, muted, 0.90, "center", 0.1, isMinimal);
        }
    }

    // 3. Full Pixel Forecast Card
    _drawForecastFull(cr, w, h, pal, font, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const cw = 372;
        const ch = 394;
        const x0 = cx - cw / 2;
        const y0 = cy - ch / 2;
        const isMinimal = this.surfaceStyle === "minimal";
        const wx = this._weather;

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            roundedRectPath(ctx, x0 - pad, y0 - pad, cw + pad * 2, ch + pad * 2, 28 + pad * 0.3);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;

        const locTitle = wx ? (wx.sub ? `${wx.city}, ${wx.sub}` : wx.city) : "Local Area";
        drawText(cr, locTitle.slice(0, 26), x0 + 20, y0 + 26, font, 12.5, Pango.Weight.BOLD, ink, 0.95, "left", 0.05, isMinimal);
        if (wx && wx.updatedStr) {
            drawText(cr, `Updated ${wx.updatedStr}`, x0 + cw - 48, y0 + 26, font, 9.8, Pango.Weight.MEDIUM, muted, 0.88, "right", 0.05, isMinimal);
        }
        const rCx = x0 + cw - 28;
        const rCy = y0 + 26;
        this._refreshBtnRect = { x: rCx - 16, y: rCy - 16, w: 32, h: 32 };
        if (!isMinimal) {
            cr.newPath(); cr.arc(rCx, rCy, 13, 0, Math.PI * 2);
            setSource(cr, pal.innerCard, 0.9); cr.fill();
        }
        drawRefreshGlyph(cr, rCx, rCy, 6.2, ink);

        drawWeatherIcon(cr, x0 + 40, y0 + 68, 42, wx ? wx.icon : "partly", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        const condTxt = wx ? `${wx.label}${this.showEmojiBadge && this.iconStyle !== "emoji" ? " " + wx.emoji : ""}` : this._weatherStatus;
        drawText(cr, condTxt, x0 + 68, y0 + 68, font, 20, Pango.Weight.SEMIBOLD, ink, 1.0, "left", -0.3, isMinimal);

        if (wx) {
            drawText(cr, `Feels like ${this._formatTemp(wx.feelsC, true)}`, x0 + 20, y0 + 102, font, 13.5, Pango.Weight.MEDIUM, muted, 0.96, "left", 0, isMinimal);
            drawText(cr, `${this._formatTemp(wx.highC, true)} · ${this._formatTemp(wx.lowC, true)}`, x0 + 20, y0 + 124, font, 13, Pango.Weight.SEMIBOLD, ink, 0.90, "left", 0, isMinimal);
            if (this.showAqi && this._aqi && this._aqi.usAqi !== null) {
                this._drawAqiPill(cr, x0 + 104, y0 + 124, font, pal, "left", isMinimal);
            }
        }

        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", x0 + cw - 20, y0 + 92, font, 62, Pango.Weight.SEMIBOLD, ink, 1.0, "right", -2.5, isMinimal);
        const altHero = wx ? this._formatAltTemp(wx.tempC) : "";
        if (altHero) {
            drawText(cr, altHero, x0 + cw - 24, y0 + 128, font, 13, Pango.Weight.BOLD, muted, 0.9, "right", 0, isMinimal);
        }

        const hx0 = x0 + 14;
        const hy0 = y0 + 148;
        const hw = cw - 28;
        const hh = 96;
        if (!isMinimal) {
            roundedRectPath(cr, hx0, hy0, hw, hh, 18);
            setSource(cr, pal.innerCard, this.surfaceStyle === "translucent" ? 0.78 : 0.98);
            cr.fill();
        }
        const hours = (wx && Array.isArray(wx.hourly)) ? wx.hourly.slice(0, 5) : [];
        if (hours.length > 0) {
            const colW = hw / hours.length;
            for (let i = 0; i < hours.length; i++) {
                const px = hx0 + colW * (i + 0.5);
                const hr = hours[i];
                drawText(cr, this._formatTemp(hr.tempC, true), px, hy0 + 19, font, 12.5, Pango.Weight.SEMIBOLD, ink, 0.96, "center", 0, isMinimal);
                drawWeatherIcon(cr, px, hy0 + 48, 30, hr.icon, hr.isDay, pal, this.iconStyle, this._animPhase + i * 0.5, hr.tempC);
                drawText(cr, hr.label, px, hy0 + 79, font, 10.2, Pango.Weight.SEMIBOLD, muted, 0.92, "center", 0.2, isMinimal);
            }
        } else {
            drawText(cr, "Hourly forecast loading…", cx, hy0 + hh / 2, font, 12, Pango.Weight.MEDIUM, muted, 0.85, "center", 0, isMinimal);
        }

        const days = (wx && Array.isArray(wx.daily)) ? wx.daily.slice(0, 3) : [];
        let dy = hy0 + hh + 10;
        for (let i = 0; i < days.length; i++) {
            const d = days[i];
            const rowH = 33;
            if (!isMinimal) {
                roundedRectPath(cr, hx0, dy, hw, rowH, 12);
                setSource(cr, pal.innerCard, this.surfaceStyle === "translucent" ? 0.78 : 0.98);
                cr.fill();
            }
            drawText(cr, d.label, hx0 + 14, dy + rowH / 2, font, 12.5, Pango.Weight.SEMIBOLD, ink, 0.95, "left", 0, isMinimal);
            if (d.rainPct >= 20) {
                drawText(cr, `${d.rainPct}%`, hx0 + hw - 134, dy + rowH / 2, font, 10.2, Pango.Weight.BOLD, [0.20, 0.56, 0.92], 0.92, "right", 0, isMinimal);
            }
            drawText(cr, `${this._formatTemp(d.highC, true)}  ${this._formatTemp(d.lowC, true)}`, hx0 + hw - 48, dy + rowH / 2, font, 12.5, Pango.Weight.SEMIBOLD, ink, 0.92, "right", 0, isMinimal);
            drawWeatherIcon(cr, hx0 + hw - 22, dy + rowH / 2, 24, d.icon, true, pal, this.iconStyle, this._animPhase + i * 0.7, d.highC);
            dy += rowH + 6;
        }

        const footParts = [];
        if (wx && wx.sunriseStr && wx.sunriseStr !== "—") footParts.push(`🌅 ${wx.sunriseStr}`);
        if (wx && wx.sunsetStr && wx.sunsetStr !== "—") footParts.push(`🌇 ${wx.sunsetStr}`);
        if (wx && wx.humidity != null) footParts.push(`RH ${Math.round(wx.humidity)}%`);
        if (wx && wx.windKmh != null) footParts.push(`${Math.round(wx.windKmh)} km/h`);
        drawText(cr, footParts.join("  ·  ") || "Open-Meteo", cx, y0 + ch - 13, font, 9.5, Pango.Weight.MEDIUM, muted, 0.88, "center", 0.1, isMinimal);
    }

    // 4. Sun, Rain & UV Prediction Card
    _drawSunRainCard(cr, w, h, pal, font, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const cw = 326;
        const ch = 166;
        const x0 = cx - cw / 2;
        const y0 = cy - ch / 2;
        const isMinimal = this.surfaceStyle === "minimal";
        const wx = this._weather;

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            superellipsePath(ctx, cx, cy, cw / 2 + pad, ch / 2 + pad, 4.4, 180);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;

        drawText(cr, (wx ? wx.city : "Local Area").toUpperCase(), x0 + 20, y0 + 24, font, 10.5, Pango.Weight.BOLD, pal.primary, 0.95, "left", 1.0, isMinimal);
        drawText(cr, wx ? wx.nextRainWindow : "Loading rain outlook…", x0 + cw - 20, y0 + 24, font, 10.2, Pango.Weight.BOLD, [0.20, 0.56, 0.92], 0.95, "right", 0, isMinimal);

        drawWeatherIcon(cr, x0 + 44, y0 + 70, 46, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", x0 + 80, y0 + 68, font, 44, Pango.Weight.SEMIBOLD, ink, 1.0, "left", -2, isMinimal);
        drawText(cr, wx ? `${wx.label} · Feels ${this._formatTemp(wx.feelsC, true)}` : this._weatherStatus, x0 + 20, y0 + 106, font, 11.8, Pango.Weight.SEMIBOLD, muted, 0.95, "left", 0, isMinimal);

        const boxes = [
            { k: "SUNRISE", v: wx ? wx.sunriseStr : "—" },
            { k: "SUNSET", v: wx ? wx.sunsetStr : "—" },
            { k: "RAIN MAX", v: wx ? `${wx.rainPctMax}%` : "—" },
            { k: "UV INDEX", v: wx && wx.uvMax != null ? `${wx.uvMax.toFixed(1)}` : "—" }
        ];
        const bW = (cw - 32 - 18) / 4;
        for (let i = 0; i < boxes.length; i++) {
            const bx = x0 + 16 + i * (bW + 6);
            if (!isMinimal) {
                roundedRectPath(cr, bx, y0 + 122, bW, 34, 10);
                setSource(cr, pal.innerCard, this.surfaceStyle === "translucent" ? 0.65 : 0.90);
                cr.fill();
            }
            drawText(cr, boxes[i].v, bx + bW / 2, y0 + 134, font, 10.6, Pango.Weight.BOLD, ink, 0.96, "center", 0, isMinimal);
            drawText(cr, boxes[i].k, bx + bW / 2, y0 + 148, font, 7.6, Pango.Weight.BOLD, muted, 0.85, "center", 0.3, isMinimal);
        }
    }

    // 5. AQI & Weather Details Card
    _drawAqiCard(cr, w, h, pal, font, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const cw = 316;
        const ch = 160;
        const x0 = cx - cw / 2;
        const y0 = cy - ch / 2;
        const isMinimal = this.surfaceStyle === "minimal";
        const wx = this._weather;
        const aqi = this._aqi;
        const aqiInfo = getAqiInfo(aqi ? aqi.usAqi : null, pal.isDark);

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            superellipsePath(ctx, cx, cy, cw / 2 + pad, ch / 2 + pad, 4.4, 180);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;

        drawText(cr, (wx ? wx.city : "Local Area").toUpperCase(), x0 + 20, y0 + 24, font, 10.5, Pango.Weight.BOLD, pal.primary, 0.95, "left", 1.0, isMinimal);
        drawWeatherIcon(cr, x0 + 44, y0 + 68, 44, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", x0 + 76, y0 + 66, font, 42, Pango.Weight.SEMIBOLD, ink, 1.0, "left", -2, isMinimal);
        drawText(cr, wx ? wx.label : this._weatherStatus, x0 + 20, y0 + 104, font, 12.2, Pango.Weight.SEMIBOLD, muted, 0.95, "left", 0, isMinimal);

        const gCx = x0 + cw - 60;
        const gCy = y0 + 62;
        const aqiVal = aqi && aqi.usAqi !== null ? aqi.usAqi : 0;
        drawArcGauge(cr, gCx, gCy, 33, 7.5, Math.min(1, aqiVal / 250), aqiInfo.color, isMinimal ? [1, 1, 1] : pal.surfaceVariant);
        drawText(cr, aqi && aqi.usAqi !== null ? String(aqi.usAqi) : "—", gCx, gCy - 4, font, 21, Pango.Weight.BOLD, ink, 1.0, "center", -0.5, isMinimal);
        drawText(cr, "US AQI", gCx, gCy + 14, font, 8.2, Pango.Weight.BOLD, muted, 0.9, "center", 0.5, isMinimal);
        drawText(cr, aqiInfo.label, gCx, y0 + 106, font, 11.2, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : aqiInfo.color, 1.0, "center", 0.2, isMinimal);

        const metrics = [
            { k: "PM2.5", v: aqi && aqi.pm25 != null ? `${aqi.pm25.toFixed(1)}` : "—" },
            { k: "PM10", v: aqi && aqi.pm10 != null ? `${aqi.pm10.toFixed(0)}` : "—" },
            { k: "RH", v: wx && wx.humidity != null ? `${Math.round(wx.humidity)}%` : "—" },
            { k: "RAIN", v: wx ? `${wx.rainPctNow}%` : "—" }
        ];
        const mW = (cw - 32) / metrics.length;
        for (let i = 0; i < metrics.length; i++) {
            const mx = x0 + 16 + i * mW + mW / 2;
            drawText(cr, metrics[i].v, mx, y0 + 131, font, 12.2, Pango.Weight.BOLD, ink, 0.96, "center", 0, isMinimal);
            drawText(cr, metrics[i].k, mx, y0 + 146, font, 8.5, Pango.Weight.BOLD, muted, 0.85, "center", 0.5, isMinimal);
        }
    }

    // 6. Horizontal Weather Capsule Pill
    _drawPill(cr, w, h, pal, font, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const pw = 318;
        const ph = 90;
        const x0 = cx - pw / 2;
        const y0 = cy - ph / 2;
        const isMinimal = this.surfaceStyle === "minimal";

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            roundedRectPath(ctx, x0 - pad, y0 - pad, pw + pad * 2, ph + pad * 2, (ph + pad * 2) / 2);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;
        const accent = isMinimal ? [1, 1, 1] : pal.primary;

        if (!isMinimal) {
            cr.newPath(); cr.arc(x0 + 46, cy, 30, 0, Math.PI * 2);
            setSource(cr, pal.surfaceVariant, 0.72); cr.fill();
        }

        const wx = this._weather;
        drawWeatherIcon(cr, x0 + 46, cy, 46, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", x0 + 88, cy - 1, font, 38, Pango.Weight.SEMIBOLD, ink, 1.0, "left", -1.5, isMinimal);
        const cond = wx ? `${wx.label}${this.showEmojiBadge && this.iconStyle !== "emoji" ? " " + wx.emoji : ""}` : this._weatherStatus;
        drawText(cr, cond.slice(0, 17), x0 + pw - 22, cy - 13, font, 11.5, Pango.Weight.BOLD, accent, 0.96, "right", 0.1, isMinimal);
        const sub = wx ? `${wx.city} · ${wx.rainPctNow}% rain` : "";
        drawText(cr, sub.slice(0, 22), x0 + pw - 22, cy + 7, font, 10.2, Pango.Weight.MEDIUM, muted, 0.90, "right", 0.1, isMinimal);
        if (this.showAqi && this._aqi && this._aqi.usAqi !== null) {
            const ai = getAqiInfo(this._aqi.usAqi, pal.isDark);
            drawText(cr, `AQI ${this._aqi.usAqi} · ${ai.label}`, x0 + pw - 22, cy + 23, font, 9.6, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : ai.color, 0.96, "right", 0.2, isMinimal);
        }
    }

    // 7. Scallop & Clover organic badges
    _drawOrganicBadge(cr, w, h, pal, font, shapeType, animMeta) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const isMinimal = this.surfaceStyle === "minimal";

        this._drawSurfaceWithAnim(cr, w, h, (ctx, pad) => {
            if (shapeType === "clover") clover4Path(ctx, cx, cy, 86 + pad, 0.135, 220);
            else scallopPath(ctx, cx, cy, 88 + pad, 12, 0.056, 240);
        }, pal, animMeta);

        const ink = isMinimal ? [1, 1, 1] : pal.onSurface;
        const muted = isMinimal ? [0.92, 0.96, 1] : pal.onSurfaceVar;
        const wx = this._weather;

        drawWeatherIcon(cr, cx, cy - 42, 46, wx ? wx.icon : "clear", wx ? wx.isDay : true, pal, this.iconStyle, this._animPhase, wx ? wx.tempC : null);
        drawText(cr, wx ? this._formatTemp(wx.tempC, true) : "--°", cx, cy + 12, font, 52, Pango.Weight.SEMIBOLD, ink, 1.0, "center", -2.5, isMinimal);
        drawText(cr, wx ? `${wx.label} · ${wx.rainPctNow}%` : this._weatherStatus, cx, cy + 48, font, 10.6, Pango.Weight.BOLD, muted, 0.92, "center", 0.2, isMinimal);
        if (this.showAqi && this._aqi && this._aqi.usAqi !== null) {
            const ai = getAqiInfo(this._aqi.usAqi, pal.isDark);
            drawText(cr, `AQI ${this._aqi.usAqi}`, cx, cy + 66, font, 9.5, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : ai.color, 0.95, "center", 0.3, isMinimal);
        }
    }
}

function main(metadata, desklet_id) {
    return new PixelTemperatureDesklet(metadata, desklet_id);
}
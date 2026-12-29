const Cairo = imports.cairo;
const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Mainloop = imports.mainloop;
const Pango = imports.gi.Pango;
const PangoCairo = imports.gi.PangoCairo;
const St = imports.gi.St;

const Desklet = imports.ui.desklet;
const Settings = imports.ui.settings;

// Material You Light + Dark paired palettes (default: Pixel 7 Lemongrass)
const PALETTES = {
    lemongrass: {
        light: {
            surface: [0.886, 0.941, 0.788],        // #E2F0C9 Pixel 7 Lemongrass
            surfaceVariant: [0.816, 0.894, 0.678], // #D0E4AD
            primary: [0.200, 0.337, 0.086],        // #335616
            onPrimary: [0.957, 0.984, 0.902],
            secondary: [0.318, 0.420, 0.227],      // #516B3A
            tertiary: [0.110, 0.435, 0.451],       // #1C6F73 Pixel teal second dot
            onSurface: [0.173, 0.286, 0.082],      // #2C4915
            onSurfaceVar: [0.302, 0.400, 0.212],   // #4D6636
            outline: [0.576, 0.686, 0.420],
            isDark: false
        },
        dark: {
            surface: [0.149, 0.184, 0.114],        // #262F1D
            surfaceVariant: [0.200, 0.247, 0.149], // #333F26
            primary: [0.776, 0.886, 0.561],        // #C6E28F
            onPrimary: [0.133, 0.204, 0.067],
            secondary: [0.647, 0.745, 0.494],      // #A5BE7E
            tertiary: [0.408, 0.812, 0.827],       // #68CFD3
            onSurface: [0.886, 0.941, 0.788],      // #E2F0C9
            onSurfaceVar: [0.690, 0.761, 0.600],   // #B0C299
            outline: [0.361, 0.435, 0.282],
            isDark: true
        }
    },
    ocean: {
        light: {
            surface: [0.843, 0.925, 0.973],
            surfaceVariant: [0.741, 0.875, 0.937],
            primary: [0.043, 0.337, 0.478],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.227, 0.392, 0.482],
            tertiary: [0.784, 0.278, 0.322],
            onSurface: [0.024, 0.196, 0.290],
            onSurfaceVar: [0.208, 0.333, 0.408],
            outline: [0.478, 0.678, 0.780],
            isDark: false
        },
        dark: {
            surface: [0.098, 0.153, 0.188],
            surfaceVariant: [0.145, 0.220, 0.267],
            primary: [0.561, 0.827, 0.965],
            onPrimary: [0.000, 0.204, 0.290],
            secondary: [0.663, 0.776, 0.839],
            tertiary: [1.000, 0.659, 0.686],
            onSurface: [0.863, 0.937, 0.976],
            onSurfaceVar: [0.612, 0.722, 0.780],
            outline: [0.298, 0.427, 0.502],
            isDark: true
        }
    },
    sage: {
        light: {
            surface: [0.843, 0.925, 0.855],
            surfaceVariant: [0.737, 0.867, 0.753],
            primary: [0.122, 0.388, 0.216],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.294, 0.388, 0.314],
            tertiary: [0.769, 0.353, 0.196],
            onSurface: [0.059, 0.220, 0.118],
            onSurfaceVar: [0.231, 0.341, 0.259],
            outline: [0.494, 0.678, 0.529],
            isDark: false
        },
        dark: {
            surface: [0.106, 0.165, 0.125],
            surfaceVariant: [0.153, 0.231, 0.180],
            primary: [0.576, 0.851, 0.651],
            onPrimary: [0.047, 0.216, 0.106],
            secondary: [0.659, 0.784, 0.690],
            tertiary: [1.000, 0.702, 0.588],
            onSurface: [0.847, 0.933, 0.875],
            onSurfaceVar: [0.612, 0.737, 0.647],
            outline: [0.302, 0.443, 0.341],
            isDark: true
        }
    },
    lavender: {
        light: {
            surface: [0.906, 0.875, 1.000],
            surfaceVariant: [0.824, 0.773, 0.988],
            primary: [0.310, 0.212, 0.722],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.361, 0.329, 0.478],
            tertiary: [0.725, 0.247, 0.455],
            onSurface: [0.145, 0.078, 0.380],
            onSurfaceVar: [0.306, 0.263, 0.439],
            outline: [0.600, 0.529, 0.855],
            isDark: false
        },
        dark: {
            surface: [0.141, 0.122, 0.212],
            surfaceVariant: [0.200, 0.173, 0.294],
            primary: [0.796, 0.753, 1.000],
            onPrimary: [0.180, 0.114, 0.439],
            secondary: [0.753, 0.718, 0.863],
            tertiary: [1.000, 0.663, 0.804],
            onSurface: [0.922, 0.898, 1.000],
            onSurfaceVar: [0.710, 0.678, 0.816],
            outline: [0.392, 0.345, 0.545],
            isDark: true
        }
    },
    peach: {
        light: {
            surface: [1.000, 0.890, 0.835],
            surfaceVariant: [0.973, 0.788, 0.706],
            primary: [0.596, 0.227, 0.086],
            onPrimary: [1.0, 1.0, 1.0],
            secondary: [0.467, 0.337, 0.278],
            tertiary: [0.106, 0.420, 0.522],
            onSurface: [0.290, 0.094, 0.024],
            onSurfaceVar: [0.420, 0.263, 0.200],
            outline: [0.839, 0.576, 0.478],
            isDark: false
        },
        dark: {
            surface: [0.192, 0.129, 0.106],
            surfaceVariant: [0.267, 0.180, 0.149],
            primary: [1.000, 0.710, 0.592],
            onPrimary: [0.325, 0.122, 0.043],
            secondary: [0.855, 0.722, 0.667],
            tertiary: [0.510, 0.831, 0.933],
            onSurface: [1.000, 0.902, 0.855],
            onSurfaceVar: [0.784, 0.659, 0.608],
            outline: [0.502, 0.353, 0.298],
            isDark: true
        }
    },
    mono: {
        light: {
            surface: [0.949, 0.957, 0.949],
            surfaceVariant: [0.875, 0.890, 0.878],
            primary: [0.122, 0.141, 0.129],
            onPrimary: [0.98, 0.99, 0.98],
            secondary: [0.286, 0.322, 0.298],
            tertiary: [0.290, 0.400, 0.333],
            onSurface: [0.078, 0.094, 0.086],
            onSurfaceVar: [0.329, 0.365, 0.341],
            outline: [0.690, 0.718, 0.698],
            isDark: false
        },
        dark: {
            surface: [0.110, 0.122, 0.118],
            surfaceVariant: [0.169, 0.184, 0.176],
            primary: [0.894, 0.914, 0.902],
            onPrimary: [0.110, 0.125, 0.114],
            secondary: [0.729, 0.761, 0.741],
            tertiary: [0.624, 0.761, 0.675],
            onSurface: [0.933, 0.949, 0.937],
            onSurfaceVar: [0.667, 0.706, 0.682],
            outline: [0.345, 0.376, 0.357],
            isDark: true
        }
    }
};

// ---------- Linux Mint Live Light / Dark Mode Watcher ----------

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
            } catch (e) {
                // Gracefully skip unavailable schemas
            }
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

// ---------- Cairo Shape Helpers ----------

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

function scallopPath(cr, cx, cy, baseR, lobes = 12, ampRatio = 0.056, steps = 260) {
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

// Organic tilted Pixel 7 river-pebble silhouette (matches reference screenshot!)
function pebblePath(cr, cx, cy, rx, ry, tiltRad = -0.46, steps = 180) {
    const ctilt = Math.cos(tiltRad);
    const stilt = Math.sin(tiltRad);
    const exp = 2 / 2.65;
    cr.newPath();
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);
        // Gentle asymmetry so bottom-left feels softly fuller
        const asym = 1.0 - 0.055 * ct + 0.035 * Math.sin(2 * t);
        const lx = rx * asym * Math.sign(ct) * Math.pow(Math.abs(ct), exp);
        const ly = ry * asym * Math.sign(st) * Math.pow(Math.abs(st), exp);
        const x = cx + lx * ctilt - ly * stilt;
        const y = cy + lx * stilt + ly * ctilt;
        if (i === 0) cr.moveTo(x, y);
        else cr.lineTo(x, y);
    }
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

function drawCapsuleLine(cr, cx, cy, angleRad, startOffset, length, thickness, color, alpha = 1.0) {
    cr.save();
    cr.translate(cx, cy);
    cr.rotate(angleRad);
    cr.setLineCap(Cairo.LineCap.ROUND);
    cr.setLineWidth(thickness);
    setSource(cr, color, alpha);
    cr.newPath();
    cr.moveTo(0, -startOffset);
    cr.lineTo(0, -(startOffset + length));
    cr.stroke();
    cr.restore();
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

function drawCenteredText(cr, text, cx, cy, fontFamily, sizePx, weight, color, alpha = 1.0, letterSpacingPx = 0, shadow = false) {
    const { layout, w, h } = makeLayout(cr, text, fontFamily, sizePx, weight, letterSpacingPx);
    const x = cx - w / 2;
    const y = cy - h / 2;
    if (shadow) {
        cr.save();
        cr.moveTo(x, y + Math.max(1.5, sizePx * 0.04));
        cr.setSourceRGBA(0, 0, 0, 0.28);
        PangoCairo.show_layout(cr, layout);
        cr.restore();
    }
    cr.save();
    cr.moveTo(x, y);
    setSource(cr, color, alpha);
    PangoCairo.show_layout(cr, layout);
    cr.restore();
    return { w, h };
}

// Draws text smoothly curving along a circular arc (iconic Pixel 7 "Tue 4" clock date!)
function drawCurvedText(cr, text, cx, cy, radius, centerAngleRad, fontFamily, sizePx, weight, color, alpha = 1.0) {
    if (!text) return;
    const chars = Array.from(text);
    const glyphs = chars.map((ch) => makeLayout(cr, ch, fontFamily, sizePx, weight, 0));
    const tracking = sizePx * 0.08;
    const totalArc = glyphs.reduce((acc, g, idx) => acc + g.w + (idx < glyphs.length - 1 ? tracking : 0), 0) / radius;
    let angle = centerAngleRad - totalArc / 2;

    for (const g of glyphs) {
        const halfCharArc = (g.w / 2) / radius;
        const a = angle + halfCharArc;
        cr.save();
        cr.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        cr.rotate(a + Math.PI / 2);
        cr.moveTo(-g.w / 2, -g.h / 2);
        setSource(cr, color, alpha);
        PangoCairo.show_layout(cr, g.layout);
        cr.restore();
        angle += (g.w + tracking) / radius;
    }
}

class PixelClockDesklet extends Desklet.Desklet {
    constructor(metadata, desklet_id) {
        super(metadata, desklet_id);

        this._timeoutId = 0;
        this._destroyed = false;

        this._themeWatcher = new SystemThemeWatcher(() => {
            if (!this._destroyed && this.colorMode === "auto") {
                this._canvas.queue_repaint();
            }
        });

        this.settings = new Settings.DeskletSettings(this, metadata.uuid, desklet_id);
        this.settings.bind("clock-style", "clockStyle", () => this._onSettingsChanged());
        this.settings.bind("color-mode", "colorMode", () => this._onSettingsChanged());
        this.settings.bind("color-theme", "colorTheme", () => this._onSettingsChanged());
        this.settings.bind("surface-style", "surfaceStyle", () => this._onSettingsChanged());
        this.settings.bind("surface-opacity", "surfaceOpacity", () => this._onSettingsChanged());
        this.settings.bind("widget-scale", "widgetScale", () => this._onSettingsChanged());
        this.settings.bind("font-family", "fontFamily", () => this._onSettingsChanged());
        this.settings.bind("show-shadow", "showShadow", () => this._onSettingsChanged());
        this.settings.bind("use-24h", "use24h", () => this._onSettingsChanged());
        this.settings.bind("show-seconds", "showSeconds", () => this._onSettingsChanged());
        this.settings.bind("smooth-seconds", "smoothSeconds", () => this._onSettingsChanged());
        this.settings.bind("show-date", "showDate", () => this._onSettingsChanged());
        this.settings.bind("date-format", "dateFormat", () => this._onSettingsChanged());
        this.settings.bind("show-numerals", "showNumerals", () => this._onSettingsChanged());
        this.settings.bind("show-tick-marks", "showTickMarks", () => this._onSettingsChanged());
        this.settings.bind("custom-label", "customLabel", () => this._onSettingsChanged());

        this._container = new St.Bin({ style_class: "pixel-clock-container" });
        this._canvas = new St.DrawingArea();
        this._canvas.connect("repaint", (area) => this._onRepaint(area));
        this._container.set_child(this._canvas);
        this.setContent(this._container);

        this._menu.addSettingsAction(_("Date and Time Settings"), "calendar");
        this._menu.addAction(_("Next Shape"), () => this._cycleStyle());
        this._menu.addAction(_("Next Palette"), () => this._cyclePalette());
        this._menu.addAction(_("Cycle Mode (Auto / Light / Dark)"), () => this._cycleMode());
    }

    _cycleStyle() {
        const order = ["pixel-scallop", "scallop-classic", "pebble-analog", "clover-analog", "squircle", "stacked", "horizontal"];
        this.clockStyle = order[(order.indexOf(this.clockStyle) + 1) % order.length];
        this._onSettingsChanged();
    }

    _cyclePalette() {
        const order = ["lemongrass", "ocean", "sage", "lavender", "peach", "mono"];
        this.colorTheme = order[(order.indexOf(this.colorTheme) + 1) % order.length];
        this._onSettingsChanged();
    }

    _cycleMode() {
        const order = ["auto", "light", "dark"];
        this.colorMode = order[(order.indexOf(this.colorMode) + 1) % order.length];
        this._onSettingsChanged();
    }

    _isDark() {
        if (this.colorMode === "dark") return true;
        if (this.colorMode === "light") return false;
        return this._themeWatcher ? this._themeWatcher.isDark() : false;
    }

    _getPalette() {
        const entry = PALETTES[this.colorTheme] || PALETTES.lemongrass;
        return this._isDark() ? entry.dark : entry.light;
    }

    _getBaseSize() {
        switch (this.clockStyle) {
            case "stacked":
                return { w: 230, h: 256 };
            case "horizontal":
                return { w: 324, h: 146 };
            case "pebble-analog":
                return { w: 266, h: 244 };
            case "clover-analog":
                return { w: 256, h: 256 };
            case "squircle":
                return { w: 248, h: 248 };
            case "scallop-classic":
            case "pixel-scallop":
            default:
                return { w: 264, h: 264 };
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

    _onSettingsChanged() {
        if (this._destroyed) return;
        this._updateCanvasSize();
        this._scheduleTick();
        this._canvas.queue_repaint();
    }

    _scheduleTick() {
        if (this._timeoutId) {
            Mainloop.source_remove(this._timeoutId);
            this._timeoutId = 0;
        }
        if (this._destroyed) return;

        const isAnalog = ["pixel-scallop", "scallop-classic", "pebble-analog", "clover-analog", "squircle"].includes(this.clockStyle);
        if (isAnalog && this.showSeconds && this.smoothSeconds) {
            this._timeoutId = Mainloop.timeout_add(66, () => {
                if (this._destroyed) return false;
                this._canvas.queue_repaint();
                return true;
            });
            return;
        }

        const now = new Date();
        const delayMs = this.showSeconds
            ? Math.max(120, 1005 - now.getMilliseconds())
            : Math.max(500, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 30);

        this._timeoutId = Mainloop.timeout_add(delayMs, () => {
            if (this._destroyed) return false;
            this._canvas.queue_repaint();
            this._scheduleTick();
            return false;
        });
    }

    on_desklet_added_to_desktop() {
        this._onSettingsChanged();
    }

    on_desklet_removed() {
        this._destroyed = true;
        if (this._timeoutId) {
            Mainloop.source_remove(this._timeoutId);
            this._timeoutId = 0;
        }
        if (this._themeWatcher) {
            this._themeWatcher.destroy();
            this._themeWatcher = null;
        }
        if (this.settings) {
            this.settings.finalize();
        }
    }

    _getSurfaceAlpha() {
        const op = Math.max(0.2, Math.min(1.0, (Number(this.surfaceOpacity) || 98) / 100));
        if (this.surfaceStyle === "translucent") return Math.min(op, 0.72);
        return op;
    }

    _getShortDateText() {
        if (this.customLabel && this.customLabel.trim().length > 0) {
            return this.customLabel.trim();
        }
        if (!this.showDate) return "";
        try {
            return GLib.DateTime.new_now_local().format("%a %-d") || "";
        } catch (e) {
            return new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
        }
    }

    _getSubtitleText() {
        if (this.customLabel && this.customLabel.trim().length > 0) {
            return this.customLabel.trim();
        }
        if (!this.showDate) return "";
        try {
            const gdt = GLib.DateTime.new_now_local();
            const fmt = (this.dateFormat && this.dateFormat.trim().length > 0)
                ? this.dateFormat.trim()
                : "%a, %b %-d";
            return gdt.format(fmt) || "";
        } catch (e) {
            return new Date().toLocaleDateString();
        }
    }

    _drawSurface(cr, drawPathFn, pal) {
        if (this.surfaceStyle === "minimal") return;
        const alpha = this._getSurfaceAlpha();

        if (this.showShadow) {
            const layers = [
                { dy: 5, blurAlpha: 0.08, pad: 4 },
                { dy: 3, blurAlpha: 0.09, pad: 2 },
                { dy: 1.5, blurAlpha: 0.07, pad: 0 }
            ];
            for (const l of layers) {
                cr.save();
                cr.translate(0, l.dy);
                drawPathFn(cr, l.pad);
                cr.setSourceRGBA(0, 0, 0, l.blurAlpha * alpha);
                cr.fill();
                cr.restore();
            }
        }

        drawPathFn(cr, 0);
        setSource(cr, pal.surface, alpha);
        cr.fillPreserve();

        if (this.surfaceStyle === "translucent") {
            const borderCol = pal.isDark ? [1, 1, 1] : pal.outline;
            const borderAlpha = pal.isDark ? 0.16 : 0.45;
            cr.setLineWidth(1.4);
            setSource(cr, borderCol, borderAlpha);
            cr.stroke();
        } else {
            cr.newPath();
        }
    }

    _onRepaint(area) {
        const cr = area.get_context();
        try {
            cr.setOperator(Cairo.Operator.CLEAR);
            cr.paint();
            cr.setOperator(Cairo.Operator.OVER);

            const [surfW, surfH] = area.get_surface_size();
            const base = this._getBaseSize();
            const scale = Math.min(surfW / base.w, surfH / base.h);
            cr.scale(scale, scale);

            const pal = this._getPalette();
            const now = new Date();
            const font = this.fontFamily || "Montserrat";

            switch (this.clockStyle) {
                case "stacked":
                    this._drawStackedDigital(cr, base.w, base.h, now, pal, font);
                    break;
                case "horizontal":
                    this._drawHorizontalDigital(cr, base.w, base.h, now, pal, font);
                    break;
                case "scallop-classic":
                    this._drawClassicAnalog(cr, base.w, base.h, now, pal, font, "scallop");
                    break;
                case "squircle":
                    this._drawClassicAnalog(cr, base.w, base.h, now, pal, font, "squircle");
                    break;
                case "pebble-analog":
                    this._drawMinimalPixelAnalog(cr, base.w, base.h, now, pal, font, "pebble");
                    break;
                case "clover-analog":
                    this._drawMinimalPixelAnalog(cr, base.w, base.h, now, pal, font, "clover");
                    break;
                case "pixel-scallop":
                default:
                    this._drawMinimalPixelAnalog(cr, base.w, base.h, now, pal, font, "scallop");
                    break;
            }
        } catch (e) {
            global.logError(`[pixel-clock] repaint error: ${e}`);
        } finally {
            cr.$dispose();
        }
    }

    // Authentic Google Pixel 7 minimal analog clock (matches user screenshot!)
    _drawMinimalPixelAnalog(cr, w, h, now, pal, font, shape) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const baseR = shape === "clover" ? 100 : 106;
        const isMinimal = this.surfaceStyle === "minimal";

        const pathFn = (ctx, pad) => {
            if (shape === "pebble") {
                pebblePath(ctx, cx, cy, 114 + pad, 94 + pad, -0.46, 200);
            } else if (shape === "clover") {
                clover4Path(ctx, cx, cy, baseR + pad, 0.125, 220);
            } else {
                scallopPath(ctx, cx, cy, baseR + pad, 12, 0.056, 260);
            }
        };

        this._drawSurface(cr, pathFn, pal);

        if (isMinimal) {
            pathFn(cr, 0);
            cr.setLineWidth(2.4);
            setSource(cr, pal.isDark ? [1, 1, 1] : pal.onSurface, 0.35);
            cr.stroke();
        }

        // Curved "Tue 4" date hugging upper-right inner arc (exact Pixel 7 detail!)
        const shortDate = this._getShortDateText();
        if (shortDate) {
            const dateR = shape === "pebble" ? 72 : (shape === "clover" ? 76 : 84);
            const dateAngle = shape === "pebble" ? -Math.PI * 0.27 : -Math.PI * 0.23;
            drawCurvedText(
                cr,
                shortDate,
                cx,
                cy,
                dateR,
                dateAngle,
                font,
                14.5,
                Pango.Weight.BOLD,
                isMinimal ? [1, 1, 1] : pal.onSurface,
                0.92
            );
        }

        // Time angles
        const ms = now.getMilliseconds();
        const sec = now.getSeconds() + (this.smoothSeconds ? ms / 1000 : 0);
        const min = now.getMinutes() + sec / 60;
        const hr = (now.getHours() % 12) + min / 60;

        const hrAngle = (hr / 12) * Math.PI * 2;
        const minAngle = (min / 60) * Math.PI * 2;
        const secAngle = (sec / 60) * Math.PI * 2 - Math.PI / 2;

        // Ultra-bold rounded Pixel pill hands (distinct primary/secondary contrast in light & dark modes)
        drawCapsuleLine(cr, cx, cy, minAngle, 0, baseR * 0.56, 13.0, isMinimal ? [0.95, 0.98, 0.92] : pal.secondary, 0.98);
        drawCapsuleLine(cr, cx, cy, hrAngle, 0, baseR * 0.34, 15.5, isMinimal ? [1, 1, 1] : pal.primary, 1.0);

        // Iconic floating circular second dot orbiting cleanly inside the curved date radius
        if (this.showSeconds) {
            const dotR = shape === "pebble" ? 56 : (shape === "clover" ? 58 : 65);
            const dx = cx + Math.cos(secAngle) * dotR;
            const dy = cy + Math.sin(secAngle) * dotR;
            cr.newPath();
            cr.arc(dx, dy, 8.8, 0, Math.PI * 2);
            setSource(cr, pal.tertiary, 1.0);
            cr.fill();
        }
    }

    _drawClassicAnalog(cr, w, h, now, pal, font, shape) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const baseR = shape === "scallop" ? 105 : 106;
        const isMinimal = this.surfaceStyle === "minimal";

        const pathFn = (ctx, pad) => {
            if (shape === "scallop") {
                scallopPath(ctx, cx, cy, baseR + pad, 12, 0.056, 260);
            } else {
                superellipsePath(ctx, cx, cy, baseR + pad, baseR + pad, 4.1, 180);
            }
        };

        this._drawSurface(cr, pathFn, pal);

        if (isMinimal) {
            pathFn(cr, 0);
            cr.setLineWidth(2.2);
            setSource(cr, [1, 1, 1], 0.45);
            cr.stroke();
        } else {
            cr.newPath();
            cr.arc(cx, cy, baseR * 0.80, 0, Math.PI * 2);
            setSource(cr, pal.surfaceVariant, this.surfaceStyle === "translucent" ? 0.38 : 0.62);
            cr.fill();
        }

        if (this.showTickMarks) {
            for (let i = 0; i < 12; i++) {
                const isMajor = i % 3 === 0;
                if (isMajor && this.showNumerals) continue;
                const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
                const tickR = baseR * 0.725;
                cr.newPath();
                cr.arc(cx + Math.cos(ang) * tickR, cy + Math.sin(ang) * tickR, isMajor ? 4.0 : 2.5, 0, Math.PI * 2);
                setSource(cr, isMinimal ? [1, 1, 1] : pal.onSurfaceVar, isMajor ? 0.85 : 0.45);
                cr.fill();
            }
        }

        if (this.showNumerals) {
            const numColor = isMinimal ? [1, 1, 1] : pal.onSurfaceVar;
            const numR = baseR * 0.715;
            for (const c of [
                { t: "12", a: -Math.PI / 2 },
                { t: "3", a: 0 },
                { t: "6", a: Math.PI / 2 },
                { t: "9", a: Math.PI }
            ]) {
                drawCenteredText(cr, c.t, cx + Math.cos(c.a) * numR, cy + Math.sin(c.a) * numR, font, 17, Pango.Weight.BOLD, numColor, 0.88, 0, isMinimal);
            }
        }

        const shortDate = this._getShortDateText();
        if (shortDate) {
            const badgeY = cy + baseR * 0.49;
            const { layout, w: tw, h: th } = makeLayout(cr, shortDate.toUpperCase(), font, 10.5, Pango.Weight.BOLD, 0.7);
            const pillW = tw + 14;
            const pillH = th + 5;
            if (!isMinimal) {
                roundedRectPath(cr, cx - pillW / 2, badgeY - pillH / 2, pillW, pillH, pillH / 2);
                setSource(cr, pal.surface, this.surfaceStyle === "translucent" ? 0.78 : 0.94);
                cr.fill();
            }
            cr.moveTo(cx - tw / 2, badgeY - th / 2);
            setSource(cr, isMinimal ? [1, 1, 1] : pal.primary, 0.96);
            PangoCairo.show_layout(cr, layout);
        }

        const ms = now.getMilliseconds();
        const sec = now.getSeconds() + (this.smoothSeconds ? ms / 1000 : 0);
        const min = now.getMinutes() + sec / 60;
        const hr = (now.getHours() % 12) + min / 60;

        const hrAngle = (hr / 12) * Math.PI * 2;
        const minAngle = (min / 60) * Math.PI * 2;
        const secAngle = (sec / 60) * Math.PI * 2;

        if (this.showShadow) {
            drawCapsuleLine(cr, cx + 1.5, cy + 2.5, hrAngle, 0, baseR * 0.36, 13.5, [0, 0, 0], 0.14);
            drawCapsuleLine(cr, cx + 1.5, cy + 2.5, minAngle, 0, baseR * 0.62, 10.5, [0, 0, 0], 0.12);
        }

        drawCapsuleLine(cr, cx, cy, hrAngle, 0, baseR * 0.36, 13.5, isMinimal ? [1, 1, 1] : pal.primary, 1.0);
        drawCapsuleLine(cr, cx, cy, minAngle, 0, baseR * 0.62, 10.5, isMinimal ? [0.92, 0.96, 1] : pal.onSurface, 0.95);

        if (this.showSeconds) {
            drawCapsuleLine(cr, cx, cy, secAngle, -14, baseR * 0.85, 3.2, pal.tertiary, 1.0);
            cr.save();
            cr.translate(cx, cy);
            cr.rotate(secAngle);
            cr.newPath();
            cr.arc(0, -(baseR * 0.72), 4.2, 0, Math.PI * 2);
            setSource(cr, pal.tertiary, 1.0);
            cr.fill();
            cr.restore();
        }

        cr.newPath();
        cr.arc(cx, cy, 8.5, 0, Math.PI * 2);
        setSource(cr, pal.onSurface, 1.0);
        cr.fill();
        cr.newPath();
        cr.arc(cx, cy, 4.0, 0, Math.PI * 2);
        setSource(cr, this.showSeconds ? pal.tertiary : pal.surface, 1.0);
        cr.fill();
    }

    _drawStackedDigital(cr, w, h, now, pal, font) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const rx = 98;
        const ry = 112;
        const isMinimal = this.surfaceStyle === "minimal";

        this._drawSurface(cr, (ctx, pad) => {
            superellipsePath(ctx, cx, cy, rx + pad, ry + pad, 4.3, 180);
        }, pal);

        const rawH = now.getHours();
        const isPM = rawH >= 12;
        const dispH = this.use24h ? rawH : ((rawH % 12) || 12);
        const hStr = String(dispH).padStart(2, "0");
        const mStr = String(now.getMinutes()).padStart(2, "0");
        const sStr = String(now.getSeconds()).padStart(2, "0");

        const subtitle = this._getSubtitleText();
        const numYOffset = subtitle ? 2 : 8;

        const pillText = this.showSeconds
            ? (this.use24h ? `:${sStr}` : `${isPM ? "PM" : "AM"} · ${sStr}`)
            : (this.use24h ? "" : (isPM ? "PM" : "AM"));

        if (pillText) {
            const { layout, w: tw, h: th } = makeLayout(cr, pillText, font, 10, Pango.Weight.BOLD, 0.6);
            const pw = tw + 14;
            const ph = th + 5;
            const px = cx - pw / 2;
            const py = cy - ry + 16;
            if (!isMinimal) {
                roundedRectPath(cr, px, py, pw, ph, ph / 2);
                setSource(cr, pal.surfaceVariant, 0.95);
                cr.fill();
            }
            cr.moveTo(px + (pw - tw) / 2, py + (ph - th) / 2);
            setSource(cr, isMinimal ? [1, 1, 1] : pal.primary, 0.95);
            PangoCairo.show_layout(cr, layout);
        }

        const numSize = 80;
        drawCenteredText(cr, hStr, cx, cy - 35 + numYOffset, font, numSize, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : pal.primary, 1.0, -3, isMinimal);
        drawCenteredText(cr, mStr, cx, cy + 36 + numYOffset, font, numSize, Pango.Weight.BOLD, isMinimal ? [0.95, 0.98, 1] : pal.onSurface, 1.0, -3, isMinimal);

        if (subtitle) {
            drawCenteredText(cr, subtitle.toUpperCase(), cx, cy + ry - 22, font, 11.8, Pango.Weight.SEMIBOLD, isMinimal ? [1, 1, 1] : pal.onSurfaceVar, 0.92, 1.0, isMinimal);
        }
    }

    _drawHorizontalDigital(cr, w, h, now, pal, font) {
        const cx = w / 2;
        const cy = h / 2 - 2;
        const cardW = 296;
        const cardH = 118;
        const isMinimal = this.surfaceStyle === "minimal";

        this._drawSurface(cr, (ctx, pad) => {
            roundedRectPath(ctx, cx - cardW / 2 - pad, cy - cardH / 2 - pad, cardW + pad * 2, cardH + pad * 2, (cardH + pad * 2) * 0.40);
        }, pal);

        const rawH = now.getHours();
        const isPM = rawH >= 12;
        const dispH = this.use24h ? rawH : ((rawH % 12) || 12);
        const hStr = this.use24h ? String(dispH).padStart(2, "0") : String(dispH);
        const mStr = String(now.getMinutes()).padStart(2, "0");
        const sStr = String(now.getSeconds()).padStart(2, "0");

        const subtitle = this._getSubtitleText();
        const mainY = subtitle ? cy + 9 : cy;

        if (subtitle) {
            drawCenteredText(cr, subtitle.toUpperCase(), cx, cy - 32, font, 12.5, Pango.Weight.BOLD, isMinimal ? [1, 1, 1] : pal.primary, 0.95, 1.2, isMinimal);
        }

        const timeSize = 58;
        const pH = makeLayout(cr, hStr, font, timeSize, Pango.Weight.BOLD, -1.5);
        const pC = makeLayout(cr, ":", font, timeSize * 0.92, Pango.Weight.BOLD, 0);
        const pM = makeLayout(cr, mStr, font, timeSize, Pango.Weight.BOLD, -1.5);
        const extraStr = this.showSeconds ? `:${sStr}` : (!this.use24h ? (isPM ? "PM" : "AM") : "");
        const pExtra = extraStr ? makeLayout(cr, extraStr, font, 16, Pango.Weight.BOLD, 0.4) : null;

        const gap = 3;
        const extraGap = pExtra ? 10 : 0;
        const totalW = pH.w + gap + pC.w + gap + pM.w + (pExtra ? extraGap + pExtra.w : 0);
        let curX = cx - totalW / 2;

        const drawPiece = (piece, yCenter, col, alpha = 1.0) => {
            if (isMinimal) {
                cr.moveTo(curX, yCenter - piece.h / 2 + 2);
                cr.setSourceRGBA(0, 0, 0, 0.28);
                PangoCairo.show_layout(cr, piece.layout);
            }
            cr.moveTo(curX, yCenter - piece.h / 2);
            setSource(cr, col, alpha);
            PangoCairo.show_layout(cr, piece.layout);
        };

        drawPiece(pH, mainY, isMinimal ? [1, 1, 1] : pal.onSurface);
        curX += pH.w + gap;

        const colonAlpha = this.showSeconds ? (now.getSeconds() % 2 === 0 ? 1.0 : 0.42) : 0.95;
        drawPiece(pC, mainY - 5, isMinimal ? [1, 1, 1] : pal.primary, colonAlpha);
        curX += pC.w + gap;

        drawPiece(pM, mainY, isMinimal ? [1, 1, 1] : pal.onSurface);
        curX += pM.w;

        if (pExtra) {
            curX += extraGap;
            const pillH = pExtra.h + 8;
            const pillW = pExtra.w + 14;
            const pillY = mainY + 4;
            if (!isMinimal) {
                roundedRectPath(cr, curX - 4, pillY - pillH / 2, pillW, pillH, pillH / 2);
                setSource(cr, pal.surfaceVariant, 0.95);
                cr.fill();
            }
            cr.moveTo(curX + 3, pillY - pExtra.h / 2);
            setSource(cr, isMinimal ? [1, 1, 1] : pal.primary, 0.95);
            PangoCairo.show_layout(cr, pExtra.layout);
        }
    }
}

function main(metadata, desklet_id) {
    return new PixelClockDesklet(metadata, desklet_id);
}

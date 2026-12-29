package com.awais.pixelwidgets

import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import android.os.Build
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sign
import kotlin.math.sin

data class PixelPalette(
    val key: String,
    val label: String,
    val surface: Int,
    val surfaceVariant: Int,
    val innerCard: Int,
    val primary: Int,
    val secondary: Int,
    val tertiary: Int,
    val onSurface: Int,
    val onSurfaceVar: Int,
    val isDark: Boolean
)

data class WidgetConfig(
    val style: String,
    val palette: String,
    val colorMode: String,
    val useF: Boolean = false,
    val customCity: String = ""
)

object PixelTheme {
    private const val PREFS = "pixel_widgets_v2_prefs"

    val PALETTE_OPTIONS = listOf(
        "dynamic" to "System Theme (Material You)",
        "lemongrass" to "Lemongrass (Pixel 7)",
        "peach" to "Peach (Warm Terracotta)",
        "cream" to "Cream (Warm Minimal)",
        "ocean" to "Ocean (Aqua Blue)",
        "sage" to "Sage (Forest Green)",
        "lavender" to "Lavender (Pixel Iris)",
        "mono" to "Monochrome (Neutral)"
    )

    val CLOCK_STYLES = listOf(
        "pixel-scallop" to "Pixel Scallop (Minimal Analog)",
        "scallop-classic" to "Scallop Classic (12/3/6/9 Numerals)",
        "pebble-analog" to "Pixel Pebble (Tilted Analog)",
        "clover-analog" to "Pixel Clover (4-Lobe Analog)",
        "squircle" to "Squircle Analog",
        "stacked" to "Stacked Digital (Lockscreen)",
        "horizontal" to "Horizontal Digital (At a Glance)"
    )

    val WEATHER_STYLES = listOf(
        "pebble" to "Pixel Pebble — Incline (↗)",
        "pebble-decline" to "Pixel Pebble — Decline (↘)",
        "forecast-compact" to "Forecast Card (Current + 4-Hr)",
        "aqi-card" to "AQI & Air Quality Gauge Card",
        "pill" to "Horizontal Weather Pill",
        "scallop" to "Scallop Weather Badge",
        "clover" to "Clover Weather Badge"
    )

    fun loadConfig(context: Context, widgetId: Int, defaultStyle: String): WidgetConfig {
        val sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val p = "w_${widgetId}_"
        return WidgetConfig(
            style = sp.getString("${p}style", defaultStyle) ?: defaultStyle,
            palette = sp.getString("${p}palette", "dynamic") ?: "dynamic",
            colorMode = sp.getString("${p}mode", "auto") ?: "auto",
            useF = sp.getBoolean("${p}useF", false),
            customCity = sp.getString("${p}city", "") ?: ""
        )
    }

    fun saveConfig(context: Context, widgetId: Int, cfg: WidgetConfig) {
        val p = "w_${widgetId}_"
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("${p}style", cfg.style)
            .putString("${p}palette", cfg.palette)
            .putString("${p}mode", cfg.colorMode)
            .putBoolean("${p}useF", cfg.useF)
            .putString("${p}city", cfg.customCity.trim())
            .apply()
    }

    fun deleteConfig(context: Context, widgetId: Int) {
        val p = "w_${widgetId}_"
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .remove("${p}style")
            .remove("${p}palette")
            .remove("${p}mode")
            .remove("${p}useF")
            .remove("${p}city")
            .apply()
    }

    fun resolveDark(context: Context, colorMode: String): Boolean = when (colorMode) {
        "dark" -> true
        "light" -> false
        else -> (context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
    }

    fun getPalette(context: Context, key: String, dark: Boolean): PixelPalette {
        if (key == "dynamic" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return if (dark) {
                PixelPalette(
                    key = "dynamic", label = "System Theme",
                    surface = context.getColor(android.R.color.system_accent1_800),
                    surfaceVariant = context.getColor(android.R.color.system_accent1_700),
                    innerCard = context.getColor(android.R.color.system_neutral1_800),
                    primary = context.getColor(android.R.color.system_accent1_100),
                    secondary = context.getColor(android.R.color.system_accent2_200),
                    tertiary = context.getColor(android.R.color.system_accent3_200),
                    onSurface = context.getColor(android.R.color.system_accent1_50),
                    onSurfaceVar = context.getColor(android.R.color.system_accent2_100),
                    isDark = true
                )
            } else {
                PixelPalette(
                    key = "dynamic", label = "System Theme",
                    surface = context.getColor(android.R.color.system_accent1_100),
                    surfaceVariant = context.getColor(android.R.color.system_accent1_200),
                    innerCard = context.getColor(android.R.color.system_neutral1_50),
                    primary = context.getColor(android.R.color.system_accent1_800),
                    secondary = context.getColor(android.R.color.system_accent2_700),
                    tertiary = context.getColor(android.R.color.system_accent3_600),
                    onSurface = context.getColor(android.R.color.system_accent1_900),
                    onSurfaceVar = context.getColor(android.R.color.system_accent2_800),
                    isDark = false
                )
            }
        }

        return when (key) {
            "peach" -> if (dark) PixelPalette(
                "peach", "Peach", Color.parseColor("#30231C"), Color.parseColor("#413026"),
                Color.parseColor("#3B2C23"), Color.parseColor("#FFBE8B"), Color.parseColor("#E1BDA1"),
                Color.parseColor("#FFA966"), Color.parseColor("#FFE9D9"), Color.parseColor("#D0B19B"), true
            ) else PixelPalette(
                "peach", "Peach", Color.parseColor("#FEF0E7"), Color.parseColor("#F8E0D1"),
                Color.parseColor("#FFFBF8"), Color.parseColor("#915825"), Color.parseColor("#7A502E"),
                Color.parseColor("#DA6F26"), Color.parseColor("#7A471D"), Color.parseColor("#8B6141"), false
            )
            "cream" -> if (dark) PixelPalette(
                "cream", "Cream", Color.parseColor("#242221"), Color.parseColor("#353230"),
                Color.parseColor("#302D2C"), Color.parseColor("#F1EBE6"), Color.parseColor("#C6BEB7"),
                Color.parseColor("#82C8FF"), Color.parseColor("#F4EFEA"), Color.parseColor("#B7B0AA"), true
            ) else PixelPalette(
                "cream", "Cream", Color.parseColor("#FDF1E8"), Color.parseColor("#F3E3D8"),
                Color.parseColor("#FFFFFF"), Color.parseColor("#2B2A29"), Color.parseColor("#5A5754"),
                Color.parseColor("#3283DB"), Color.parseColor("#272524"), Color.parseColor("#635E5A"), false
            )
            "ocean" -> if (dark) PixelPalette(
                "ocean", "Ocean", Color.parseColor("#192730"), Color.parseColor("#253844"),
                Color.parseColor("#21333E"), Color.parseColor("#8FD3F6"), Color.parseColor("#A9C6D6"),
                Color.parseColor("#FFA8AF"), Color.parseColor("#DCEFF9"), Color.parseColor("#9CB8C7"), true
            ) else PixelPalette(
                "ocean", "Ocean", Color.parseColor("#D7ECF8"), Color.parseColor("#BDDFEF"),
                Color.parseColor("#F7FDFF"), Color.parseColor("#0B567A"), Color.parseColor("#3A647B"),
                Color.parseColor("#C84752"), Color.parseColor("#06324A"), Color.parseColor("#355568"), false
            )
            "sage" -> if (dark) PixelPalette(
                "sage", "Sage", Color.parseColor("#1B2A20"), Color.parseColor("#273B2E"),
                Color.parseColor("#233529"), Color.parseColor("#93D9A6"), Color.parseColor("#A8C8B0"),
                Color.parseColor("#FFB396"), Color.parseColor("#D8EEDF"), Color.parseColor("#9CBC9E"), true
            ) else PixelPalette(
                "sage", "Sage", Color.parseColor("#D7ECDA"), Color.parseColor("#BCDDC0"),
                Color.parseColor("#F6FDF7"), Color.parseColor("#1F6337"), Color.parseColor("#4B6350"),
                Color.parseColor("#C45A32"), Color.parseColor("#0F381E"), Color.parseColor("#3B5742"), false
            )
            "lavender" -> if (dark) PixelPalette(
                "lavender", "Lavender", Color.parseColor("#241F36"), Color.parseColor("#332C4B"),
                Color.parseColor("#2E2844"), Color.parseColor("#CBC0FF"), Color.parseColor("#C0B7DC"),
                Color.parseColor("#FFA9CD"), Color.parseColor("#EBE5FF"), Color.parseColor("#B5ADD0"), true
            ) else PixelPalette(
                "lavender", "Lavender", Color.parseColor("#E7DFFF"), Color.parseColor("#D2C5FC"),
                Color.parseColor("#F9F7FF"), Color.parseColor("#4F36B8"), Color.parseColor("#5C547A"),
                Color.parseColor("#B93F74"), Color.parseColor("#251461"), Color.parseColor("#4E4370"), false
            )
            "mono" -> if (dark) PixelPalette(
                "mono", "Mono", Color.parseColor("#1C1F1E"), Color.parseColor("#2B2F2D"),
                Color.parseColor("#272B2A"), Color.parseColor("#E4E9E6"), Color.parseColor("#BAC2BD"),
                Color.parseColor("#9FC2AC"), Color.parseColor("#EEF2EF"), Color.parseColor("#AAB4AE"), true
            ) else PixelPalette(
                "mono", "Mono", Color.parseColor("#F2F4F2"), Color.parseColor("#DFE3E0"),
                Color.parseColor("#FFFFFF"), Color.parseColor("#1F2421"), Color.parseColor("#49524C"),
                Color.parseColor("#4A6655"), Color.parseColor("#141816"), Color.parseColor("#545D57"), false
            )
            else -> if (dark) PixelPalette(
                "lemongrass", "Lemongrass", Color.parseColor("#262F1D"), Color.parseColor("#333F26"),
                Color.parseColor("#303B24"), Color.parseColor("#C6E28F"), Color.parseColor("#A5BE7E"),
                Color.parseColor("#68CFD3"), Color.parseColor("#E2F0C9"), Color.parseColor("#B0C299"), true
            ) else PixelPalette(
                "lemongrass", "Lemongrass", Color.parseColor("#E2F0C9"), Color.parseColor("#D0E4AD"),
                Color.parseColor("#F4FAE6"), Color.parseColor("#335616"), Color.parseColor("#516B3A"),
                Color.parseColor("#1C6F73"), Color.parseColor("#2C4915"), Color.parseColor("#4D6636"), false
            )
        }
    }

    fun formatTemp(tempC: Double, useF: Boolean): String {
        val v = if (useF) tempC * 9.0 / 5.0 + 32.0 else tempC
        return "${Math.round(v)}°"
    }

    fun drawPolarShape(canvas: Canvas, cx: Float, cy: Float, paint: Paint, steps: Int = 220, rFn: (Double) -> Float) {
        val path = Path()
        for (i in 0..steps) {
            val a = (i.toDouble() / steps) * Math.PI * 2.0
            val r = rFn(a)
            val x = cx + r * cos(a).toFloat()
            val y = cy + r * sin(a).toFloat()
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        canvas.drawPath(path, paint)
    }

    fun drawScallop(canvas: Canvas, cx: Float, cy: Float, baseR: Float, paint: Paint) {
        drawPolarShape(canvas, cx, cy, paint) { a -> baseR * (1f + 0.056f * cos(12.0 * a).toFloat()) }
    }

    fun drawClover(canvas: Canvas, cx: Float, cy: Float, baseR: Float, paint: Paint) {
        drawPolarShape(canvas, cx, cy, paint, 200) { a -> baseR * (1f + 0.125f * cos(4.0 * a).toFloat()) }
    }

    fun drawPebble(canvas: Canvas, cx: Float, cy: Float, rx: Float, ry: Float, tiltRad: Float, paint: Paint) {
        val path = Path()
        val steps = 180
        val cosT = cos(tiltRad.toDouble())
        val sinT = sin(tiltRad.toDouble())
        for (i in 0..steps) {
            val t = (i.toDouble() / steps) * Math.PI * 2.0
            val ct = cos(t)
            val st = sin(t)
            val x0 = rx * sign(ct) * abs(ct).pow(0.86)
            val y0 = ry * sign(st) * abs(st).pow(0.86)
            val x = (cx + x0 * cosT - y0 * sinT).toFloat()
            val y = (cy + x0 * sinT + y0 * cosT).toFloat()
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        canvas.drawPath(path, paint)
    }

    fun drawSquircle(canvas: Canvas, cx: Float, cy: Float, rx: Float, ry: Float, paint: Paint, power: Double = 4.2) {
        val path = Path()
        val steps = 160
        for (i in 0..steps) {
            val t = (i.toDouble() / steps) * Math.PI * 2.0
            val ct = cos(t)
            val st = sin(t)
            val x = cx + (rx * sign(ct) * abs(ct).pow(2.0 / power)).toFloat()
            val y = cy + (ry * sign(st) * abs(st).pow(2.0 / power)).toFloat()
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        canvas.drawPath(path, paint)
    }

    fun renderClockBackground(style: String, pal: PixelPalette, dateLabel: String): Bitmap {
        if (style == "horizontal") {
            val w = 840; val h = 300
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val c = Canvas(bmp)
            val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
            c.drawRoundRect(RectF(12f, 12f, w - 12f, h - 12f), h / 2f, h / 2f, p)
            return bmp
        }

        val size = 560
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        val cx = size / 2f; val cy = size / 2f
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }

        when (style) {
            "pebble-analog" -> drawPebble(c, cx, cy, size * 0.45f, size * 0.39f, -0.46f, p)
            "clover-analog" -> drawClover(c, cx, cy, size * 0.405f, p)
            "squircle", "stacked" -> drawSquircle(c, cx, cy, size * 0.44f, size * 0.44f, p, 4.2)
            else -> drawScallop(c, cx, cy, size * 0.435f, p)
        }

        if (style == "scallop-classic") {
            val tp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = pal.onSurfaceVar
                textAlign = Paint.Align.CENTER
                textSize = 46f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            c.drawText("12", cx, size * 0.21f, tp)
            c.drawText("3", size * 0.81f, cy + 16f, tp)
            c.drawText("6", cx, size * 0.84f, tp)
            c.drawText("9", size * 0.19f, cy + 16f, tp)

            val pillP = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surfaceVariant }
            val pillRect = RectF(cx - 92f, size * 0.61f, cx + 92f, size * 0.695f)
            c.drawRoundRect(pillRect, 30f, 30f, pillP)

            tp.color = pal.onSurface
            tp.textSize = 24f
            c.drawText(dateLabel, cx, pillRect.centerY() + 9f, tp)
        }
        return bmp
    }
}

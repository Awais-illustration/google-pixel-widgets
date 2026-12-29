package com.awais.pixelwidgets

import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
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
    val primary: Int,
    val secondary: Int,
    val tertiary: Int,
    val onSurface: Int,
    val onSurfaceVar: Int
)

object PixelTheme {
    private const val PREFS = "pixel_widgets_prefs"

    val PALETTE_KEYS = listOf("lemongrass", "peach", "cream", "ocean", "sage", "lavender", "mono")

    fun getPalette(key: String, dark: Boolean): PixelPalette = when (key) {
        "peach" -> if (dark) PixelPalette("peach", "Peach",
            Color.parseColor("#30231C"), Color.parseColor("#413026"),
            Color.parseColor("#FFBE8B"), Color.parseColor("#E1BDA1"),
            Color.parseColor("#FFA966"), Color.parseColor("#FFE9D9"),
            Color.parseColor("#D0B19B")
        ) else PixelPalette("peach", "Peach",
            Color.parseColor("#FEF0E7"), Color.parseColor("#F8E0D1"),
            Color.parseColor("#915825"), Color.parseColor("#7A502E"),
            Color.parseColor("#DA6F26"), Color.parseColor("#7A471D"),
            Color.parseColor("#8B6141")
        )

        "cream" -> if (dark) PixelPalette("cream", "Cream",
            Color.parseColor("#242221"), Color.parseColor("#353230"),
            Color.parseColor("#F1EBE6"), Color.parseColor("#C6BEB7"),
            Color.parseColor("#82C8FF"), Color.parseColor("#F4EFEA"),
            Color.parseColor("#B7B0AA")
        ) else PixelPalette("cream", "Cream",
            Color.parseColor("#FDF1E8"), Color.parseColor("#F3E3D8"),
            Color.parseColor("#2B2A29"), Color.parseColor("#5A5754"),
            Color.parseColor("#3283DB"), Color.parseColor("#272524"),
            Color.parseColor("#635E5A")
        )

        "ocean" -> if (dark) PixelPalette("ocean", "Ocean",
            Color.parseColor("#192730"), Color.parseColor("#253844"),
            Color.parseColor("#8FD3F6"), Color.parseColor("#A9C6D6"),
            Color.parseColor("#FFA8AF"), Color.parseColor("#DCEFF9"),
            Color.parseColor("#9CB8C7")
        ) else PixelPalette("ocean", "Ocean",
            Color.parseColor("#D7ECF8"), Color.parseColor("#BDDFEF"),
            Color.parseColor("#0B567A"), Color.parseColor("#3A647B"),
            Color.parseColor("#C84752"), Color.parseColor("#06324A"),
            Color.parseColor("#355568")
        )

        "sage" -> if (dark) PixelPalette("sage", "Sage",
            Color.parseColor("#1B2A20"), Color.parseColor("#273B2E"),
            Color.parseColor("#93D9A6"), Color.parseColor("#A8C8B0"),
            Color.parseColor("#FFB396"), Color.parseColor("#D8EEDF"),
            Color.parseColor("#9CBC9E")
        ) else PixelPalette("sage", "Sage",
            Color.parseColor("#D7ECDA"), Color.parseColor("#BCDDC0"),
            Color.parseColor("#1F6337"), Color.parseColor("#4B6350"),
            Color.parseColor("#C45A32"), Color.parseColor("#0F381E"),
            Color.parseColor("#3B5742")
        )

        "lavender" -> if (dark) PixelPalette("lavender", "Lavender",
            Color.parseColor("#241F36"), Color.parseColor("#332C4B"),
            Color.parseColor("#CBC0FF"), Color.parseColor("#C0B7DC"),
            Color.parseColor("#FFA9CD"), Color.parseColor("#EBE5FF"),
            Color.parseColor("#B5ADD0")
        ) else PixelPalette("lavender", "Lavender",
            Color.parseColor("#E7DFFF"), Color.parseColor("#D2C5FC"),
            Color.parseColor("#4F36B8"), Color.parseColor("#5C547A"),
            Color.parseColor("#B93F74"), Color.parseColor("#251461"),
            Color.parseColor("#4E4370")
        )

        "mono" -> if (dark) PixelPalette("mono", "Mono",
            Color.parseColor("#1C1F1E"), Color.parseColor("#2B2F2D"),
            Color.parseColor("#E4E9E6"), Color.parseColor("#BAC2BD"),
            Color.parseColor("#9FC2AC"), Color.parseColor("#EEF2EF"),
            Color.parseColor("#AAB4AE")
        ) else PixelPalette("mono", "Mono",
            Color.parseColor("#F2F4F2"), Color.parseColor("#DFE3E0"),
            Color.parseColor("#1F2421"), Color.parseColor("#49524C"),
            Color.parseColor("#4A6655"), Color.parseColor("#141816"),
            Color.parseColor("#545D57")
        )

        else -> if (dark) PixelPalette("lemongrass", "Lemongrass",
            Color.parseColor("#262F1D"), Color.parseColor("#333F26"),
            Color.parseColor("#C6E28F"), Color.parseColor("#A5BE7E"),
            Color.parseColor("#68CFD3"), Color.parseColor("#E2F0C9"),
            Color.parseColor("#B0C299")
        ) else PixelPalette("lemongrass", "Lemongrass",
            Color.parseColor("#E2F0C9"), Color.parseColor("#D0E4AD"),
            Color.parseColor("#335616"), Color.parseColor("#516B3A"),
            Color.parseColor("#1C6F73"), Color.parseColor("#2C4915"),
            Color.parseColor("#4D6636")
        )
    }

    fun isDark(context: Context): Boolean {
        return when (getColorMode(context)) {
            "dark" -> true
            "light" -> false
            else -> {
                val mask = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                mask == Configuration.UI_MODE_NIGHT_YES
            }
        }
    }

    fun activePalette(context: Context): PixelPalette {
        return getPalette(getPaletteKey(context), isDark(context))
    }

    fun getPaletteKey(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("palette", "lemongrass") ?: "lemongrass"

    fun setPaletteKey(context: Context, key: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("palette", key).apply()
    }

    fun getColorMode(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("color_mode", "auto") ?: "auto"

    fun setColorMode(context: Context, mode: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("color_mode", mode).apply()
    }

    fun isFahrenheit(context: Context): Boolean =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean("use_f", false)

    fun setFahrenheit(context: Context, useF: Boolean) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("use_f", useF).apply()
    }

    fun getCustomCity(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("custom_city", "") ?: ""

    fun setCustomCity(context: Context, city: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("custom_city", city.trim()).apply()
    }

    fun formatTemp(tempC: Double, useF: Boolean): String {
        val value = if (useF) (tempC * 9.0 / 5.0 + 32.0) else tempC
        return "${Math.round(value)}°"
    }

    fun scallopBitmap(size: Int, color: Int): Bitmap {
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color }
        val cx = size / 2f
        val cy = size / 2f
        val baseR = size * 0.435f
        val amp = 0.056f
        val path = Path()
        val steps = 220
        for (i in 0..steps) {
            val a = (i.toDouble() / steps) * Math.PI * 2.0
            val r = baseR * (1.0 + amp * cos(12.0 * a)).toFloat()
            val x = cx + r * cos(a).toFloat()
            val y = cy + r * sin(a).toFloat()
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        canvas.drawPath(path, paint)
        return bmp
    }

    fun squircleBitmap(size: Int, color: Int): Bitmap {
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color }
        val cx = size / 2f
        val cy = size / 2f
        val rx = size * 0.46f
        val ry = size * 0.46f
        val path = Path()
        val steps = 160
        val power = 4.2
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
        return bmp
    }

    fun drawPebblePath(canvas: Canvas, cx: Float, cy: Float, rx: Float, ry: Float, tiltRad: Float, paint: Paint) {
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

    fun drawPillRect(canvas: Canvas, rect: RectF, paint: Paint) {
        val r = rect.height() / 2f
        canvas.drawRoundRect(rect, r, r, paint)
    }
}

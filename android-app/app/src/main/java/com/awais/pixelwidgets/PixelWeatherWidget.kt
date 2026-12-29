package com.awais.pixelwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.widget.RemoteViews

class PixelWeatherWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
        val firstCity = appWidgetIds.firstOrNull()?.let {
            PixelTheme.loadConfig(context, it, "pebble").customCity
        } ?: ""
        WeatherRepository.refreshAsync(context, firstCity) { ok ->
            if (ok) updateAll(context)
        }
    }

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        appWidgetIds.forEach { PixelTheme.deleteConfig(context, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_REFRESH) {
            val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
            val city = if (id != AppWidgetManager.INVALID_APPWIDGET_ID) {
                PixelTheme.loadConfig(context, id, "pebble").customCity
            } else ""
            WeatherRepository.refreshAsync(context, city) { updateAll(context) }
        }
    }

    companion object {
        const val ACTION_REFRESH = "com.awais.pixelwidgets.ACTION_REFRESH_WEATHER"

        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, PixelWeatherWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val cfg = PixelTheme.loadConfig(context, id, "pebble")
            val dark = PixelTheme.resolveDark(context, cfg.colorMode)
            val pal = PixelTheme.getPalette(context, cfg.palette, dark)
            val wx = WeatherRepository.getCached(context)
            val bmp = renderWeatherBitmap(cfg.style, pal, wx, cfg.useF)

            val views = RemoteViews(context.packageName, R.layout.widget_weather_canvas)
            views.setImageViewBitmap(R.id.weather_canvas, bmp)

            // Tap widget to refresh live weather (Long-press -> pencil icon to customize on spot!)
            val refreshIntent = Intent(context, PixelWeatherWidget::class.java).apply {
                action = ACTION_REFRESH
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
            }
            val pi = PendingIntent.getBroadcast(
                context, id + 5000, refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }

        fun renderWeatherBitmap(style: String, pal: PixelPalette, wx: WeatherSnapshot, useF: Boolean): Bitmap {
            val temp = PixelTheme.formatTemp(wx.tempC, useF)
            val hi = PixelTheme.formatTemp(wx.highC, useF)
            val lo = PixelTheme.formatTemp(wx.lowC, useF)

            return when (style) {
                "pill" -> {
                    val w = 960; val h = 280
                    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                    val c = Canvas(bmp)
                    val bg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
                    c.drawRoundRect(RectF(16f, 16f, w - 16f, h - 16f), h / 2f, h / 2f, bg)

                    val p = Paint(Paint.ANTI_ALIAS_FLAG)
                    p.textAlign = Paint.Align.CENTER
                    p.textSize = 112f
                    c.drawText(wx.emoji(), 146f, 178f, p)

                    p.color = pal.primary
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    p.textSize = 128f
                    c.drawText(temp, 355f, 184f, p)

                    p.textAlign = Paint.Align.LEFT
                    p.color = pal.onSurface
                    p.textSize = 48f
                    c.drawText(wx.city.take(18), 515f, 126f, p)

                    p.color = pal.onSurfaceVar
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
                    p.textSize = 35f
                    c.drawText("${wx.label()} · H:$hi L:$lo", 515f, 178f, p)
                    bmp
                }

                "forecast-compact" -> {
                    val w = 920; val h = 580
                    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                    val c = Canvas(bmp)
                    val bg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
                    PixelTheme.drawSquircle(c, w / 2f, h / 2f, w * 0.485f, h * 0.475f, bg, 4.6)

                    val p = Paint(Paint.ANTI_ALIAS_FLAG)
                    p.color = pal.onSurface
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    p.textSize = 52f
                    c.drawText(wx.city.take(20), 68f, 118f, p)

                    p.color = pal.onSurfaceVar
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
                    p.textSize = 32f
                    c.drawText("${wx.label()} · Feels ${PixelTheme.formatTemp(wx.feelsC, useF)}", 68f, 168f, p)

                    p.color = pal.primary
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    p.textSize = 112f
                    c.drawText(temp, 68f, 286f, p)

                    p.color = pal.onSurfaceVar
                    p.textSize = 32f
                    c.drawText("H:$hi  L:$lo", 300f, 276f, p)

                    p.textAlign = Paint.Align.CENTER
                    p.textSize = 136f
                    c.drawText(wx.emoji(), w - 150f, 232f, p)

                    val cardP = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.innerCard; alpha = 225 }
                    wx.hourly.take(4).forEachIndexed { idx, slot ->
                        val left = 64f + idx * 204f
                        val rect = RectF(left, 326f, left + 180f, 520f)
                        c.drawRoundRect(rect, 46f, 46f, cardP)

                        val cx = rect.centerX()
                        p.color = pal.onSurfaceVar
                        p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                        p.textSize = 28f
                        c.drawText(slot.label, cx, 378f, p)

                        p.textSize = 56f
                        c.drawText(slot.emoji, cx, 444f, p)

                        p.color = pal.primary
                        p.textSize = 34f
                        c.drawText(PixelTheme.formatTemp(slot.tempC, useF), cx, 496f, p)
                    }
                    bmp
                }

                "aqi-card" -> {
                    val size = 600
                    val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
                    val c = Canvas(bmp)
                    val cx = size / 2f; val cy = size / 2f
                    val bg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
                    PixelTheme.drawSquircle(c, cx, cy, size * 0.45f, size * 0.45f, bg, 4.2)

                    val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
                    p.color = pal.onSurfaceVar
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    p.textSize = 26f
                    c.drawText("AIR QUALITY · ${wx.city.take(12).uppercase()}", cx, 108f, p)

                    val aqiColor = when {
                        wx.aqi <= 50 -> Color.parseColor("#22C55E")
                        wx.aqi <= 100 -> Color.parseColor("#EAB308")
                        wx.aqi <= 150 -> Color.parseColor("#F97316")
                        wx.aqi <= 200 -> Color.parseColor("#EF4444")
                        else -> Color.parseColor("#A855F7")
                    }
                    val aqiLabel = when {
                        wx.aqi <= 50 -> "Good"
                        wx.aqi <= 100 -> "Moderate"
                        wx.aqi <= 150 -> "Sensitive"
                        wx.aqi <= 200 -> "Unhealthy"
                        else -> "Hazardous"
                    }

                    val arcRect = RectF(cx - 155f, cy - 135f, cx + 155f, cy + 175f)
                    val trackP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        this.style = Paint.Style.STROKE; strokeWidth = 34f; strokeCap = Paint.Cap.ROUND; color = pal.surfaceVariant
                    }
                    c.drawArc(arcRect, 135f, 270f, false, trackP)

                    val fillP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        this.style = Paint.Style.STROKE; strokeWidth = 34f; strokeCap = Paint.Cap.ROUND; color = aqiColor
                    }
                    val sweep = (wx.aqi.coerceIn(0, 200) / 200f) * 270f
                    c.drawArc(arcRect, 135f, sweep, false, fillP)

                    p.color = pal.primary
                    p.textSize = 112f
                    c.drawText("${wx.aqi}", cx, cy + 42f, p)

                    p.color = pal.onSurface
                    p.textSize = 32f
                    c.drawText(aqiLabel, cx, cy + 96f, p)

                    p.color = pal.onSurfaceVar
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
                    p.textSize = 25f
                    c.drawText("PM2.5: ${Math.round(wx.pm25)} µg/m³ · Humidity: ${wx.humidity}%", cx, size - 78f, p)
                    bmp
                }

                else -> {
                    val size = 600
                    val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
                    val c = Canvas(bmp)
                    val cx = size / 2f; val cy = size / 2f
                    val bg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
                    when (style) {
                        "pebble-decline" -> PixelTheme.drawPebble(c, cx, cy, size * 0.44f, size * 0.37f, 0.58f, bg)
                        "scallop" -> PixelTheme.drawScallop(c, cx, cy, size * 0.435f, bg)
                        "clover" -> PixelTheme.drawClover(c, cx, cy, size * 0.405f, bg)
                        else -> PixelTheme.drawPebble(c, cx, cy, size * 0.44f, size * 0.37f, -0.58f, bg)
                    }

                    val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
                    p.textSize = 104f
                    c.drawText(wx.emoji(), cx, size * 0.36f, p)

                    p.color = pal.primary
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    p.textSize = 152f
                    c.drawText(temp, cx + 14f, size * 0.63f, p)

                    p.color = pal.onSurface
                    p.textSize = 32f
                    c.drawText(wx.city.take(16), cx, size * 0.73f, p)

                    p.color = pal.onSurfaceVar
                    p.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
                    p.textSize = 26f
                    c.drawText("${wx.label()} · AQI ${wx.aqi}", cx, size * 0.80f, p)
                    bmp
                }
            }
        }
    }
}

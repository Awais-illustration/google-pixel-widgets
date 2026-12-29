package com.awais.pixelwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import android.widget.RemoteViews

class WeatherPebbleWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
        WeatherRepository.refreshAsync(context) { ok ->
            if (ok) updateAll(context)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_REFRESH) {
            WeatherRepository.refreshAsync(context) {
                updateAll(context)
                WeatherPillWidget.updateAll(context)
            }
        }
    }

    companion object {
        const val ACTION_REFRESH = "com.awais.pixelwidgets.ACTION_REFRESH_WEATHER"

        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, WeatherPebbleWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        private fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val pal = PixelTheme.activePalette(context)
            val wx = WeatherRepository.getCached(context)
            val useF = PixelTheme.isFahrenheit(context)

            val size = 512
            val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
            PixelTheme.drawPebblePath(canvas, size / 2f, size / 2f, size * 0.44f, size * 0.37f, -0.58f, bgPaint)

            val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }

            // Weather emoji
            textPaint.textSize = 92f
            canvas.drawText(wx.emoji(), size / 2f, size * 0.36f, textPaint)

            // Big temp
            textPaint.color = pal.primary
            textPaint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textPaint.textSize = 136f
            canvas.drawText(PixelTheme.formatTemp(wx.tempC, useF), size / 2f + 12f, size * 0.64f, textPaint)

            // City
            textPaint.color = pal.onSurface
            textPaint.textSize = 30f
            canvas.drawText(wx.city.take(18), size / 2f, size * 0.74f, textPaint)

            // Condition & AQI
            textPaint.color = pal.onSurfaceVar
            textPaint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
            textPaint.textSize = 24f
            canvas.drawText("${wx.label()} · AQI ${wx.aqi}", size / 2f, size * 0.81f, textPaint)

            val views = RemoteViews(context.packageName, R.layout.widget_weather_pebble)
            views.setImageViewBitmap(R.id.weather_canvas, bmp)

            val refreshIntent = Intent(context, WeatherPebbleWidget::class.java).apply { action = ACTION_REFRESH }
            val pi = PendingIntent.getBroadcast(
                context, id + 2000, refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }
    }
}

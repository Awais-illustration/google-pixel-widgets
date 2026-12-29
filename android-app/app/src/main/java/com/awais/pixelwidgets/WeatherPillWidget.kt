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
import android.graphics.RectF
import android.graphics.Typeface
import android.widget.RemoteViews

class WeatherPillWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
        WeatherRepository.refreshAsync(context) { ok ->
            if (ok) updateAll(context)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == WeatherPebbleWidget.ACTION_REFRESH) {
            WeatherRepository.refreshAsync(context) {
                updateAll(context)
                WeatherPebbleWidget.updateAll(context)
            }
        }
    }

    companion object {
        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, WeatherPillWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        private fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val pal = PixelTheme.activePalette(context)
            val wx = WeatherRepository.getCached(context)
            val useF = PixelTheme.isFahrenheit(context)

            val w = 900
            val h = 260
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)

            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.surface }
            PixelTheme.drawPillRect(canvas, RectF(16f, 16f, w - 16f, h - 16f), bgPaint)

            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            paint.textAlign = Paint.Align.CENTER
            paint.textSize = 112f
            canvas.drawText(wx.emoji(), 140f, 168f, paint)

            paint.color = pal.primary
            paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            paint.textSize = 122f
            canvas.drawText(PixelTheme.formatTemp(wx.tempC, useF), 340f, 174f, paint)

            paint.textAlign = Paint.Align.LEFT
            paint.color = pal.onSurface
            paint.textSize = 48f
            canvas.drawText(wx.city.take(18), 495f, 118f, paint)

            paint.color = pal.onSurfaceVar
            paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
            paint.textSize = 34f
            val hi = PixelTheme.formatTemp(wx.highC, useF)
            val lo = PixelTheme.formatTemp(wx.lowC, useF)
            canvas.drawText("${wx.label()} · H:$hi L:$lo", 495f, 168f, paint)

            val views = RemoteViews(context.packageName, R.layout.widget_weather_pill)
            views.setImageViewBitmap(R.id.weather_canvas, bmp)

            val refreshIntent = Intent(context, WeatherPillWidget::class.java).apply {
                action = WeatherPebbleWidget.ACTION_REFRESH
            }
            val pi = PendingIntent.getBroadcast(
                context, id + 3000, refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }
    }
}

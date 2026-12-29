package com.awais.pixelwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class PixelClockWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
    }

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        appWidgetIds.forEach { PixelTheme.deleteConfig(context, it) }
    }

    companion object {
        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, PixelClockWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val cfg = PixelTheme.loadConfig(context, id, "pixel-scallop")
            val dark = PixelTheme.resolveDark(context, cfg.colorMode)
            val pal = PixelTheme.getPalette(context, cfg.palette, dark)
            val dateLabel = SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date())

            val views = when (cfg.style) {
                "stacked" -> {
                    RemoteViews(context.packageName, R.layout.widget_clock_stacked).apply {
                        setImageViewBitmap(R.id.card_bg, PixelTheme.renderClockBackground("stacked", pal, dateLabel))
                        setTextColor(R.id.clock_hour, pal.primary)
                        setTextColor(R.id.clock_minute, pal.secondary)
                        setTextColor(R.id.clock_date, pal.onSurfaceVar)
                    }
                }
                "horizontal" -> {
                    RemoteViews(context.packageName, R.layout.widget_clock_horizontal).apply {
                        setImageViewBitmap(R.id.card_bg, PixelTheme.renderClockBackground("horizontal", pal, dateLabel))
                        setTextColor(R.id.clock_time, pal.primary)
                        setTextColor(R.id.clock_date, pal.onSurfaceVar)
                    }
                }
                else -> {
                    val layoutRes = if (dark) R.layout.widget_clock_analog_dark else R.layout.widget_clock_analog_light
                    RemoteViews(context.packageName, layoutRes).apply {
                        setImageViewBitmap(R.id.dial_bg, PixelTheme.renderClockBackground(cfg.style, pal, dateLabel))
                    }
                }
            }

            // Tapping the clock opens its own on-spot customize screen!
            val cfgIntent = Intent(context, ClockConfigActivity::class.java).apply {
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
            }
            val pi = PendingIntent.getActivity(
                context, id, cfgIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }
    }
}

package com.awais.pixelwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class ClockStackedWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
    }

    companion object {
        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, ClockStackedWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        private fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val pal = PixelTheme.activePalette(context)
            val views = RemoteViews(context.packageName, R.layout.widget_clock_stacked)
            views.setImageViewBitmap(R.id.card_bg, PixelTheme.squircleBitmap(512, pal.surface))
            views.setTextColor(R.id.clock_hour, pal.primary)
            views.setTextColor(R.id.clock_minute, pal.secondary)
            views.setTextColor(R.id.clock_date, pal.onSurfaceVar)

            val openIntent = Intent(context, MainActivity::class.java)
            val pi = PendingIntent.getActivity(
                context, id + 1000, openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }
    }
}

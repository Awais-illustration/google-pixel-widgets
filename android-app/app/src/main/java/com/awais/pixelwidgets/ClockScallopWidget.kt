package com.awais.pixelwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class ClockScallopWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
    }

    companion object {
        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, ClockScallopWidget::class.java))
            ids.forEach { updateOne(context, mgr, it) }
        }

        private fun updateOne(context: Context, manager: AppWidgetManager, id: Int) {
            val pal = PixelTheme.activePalette(context)
            val views = RemoteViews(context.packageName, R.layout.widget_clock_scallop)
            views.setImageViewBitmap(R.id.dial_bg, PixelTheme.scallopBitmap(512, pal.surface))

            val openIntent = Intent(context, MainActivity::class.java)
            val pi = PendingIntent.getActivity(
                context, id, openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pi)
            manager.updateAppWidget(id, views)
        }
    }
}

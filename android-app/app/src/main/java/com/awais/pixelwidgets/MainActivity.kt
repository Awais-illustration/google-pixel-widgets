package com.awais.pixelwidgets

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val dark = PixelTheme.resolveDark(this, "auto")
        val pal = PixelTheme.getPalette(this, "dynamic", dark)
        val bgCol = if (dark) Color.parseColor("#111411") else Color.parseColor("#F5F8F2")
        val cardCol = if (dark) Color.parseColor("#1B201B") else Color.WHITE
        val textMain = if (dark) Color.parseColor("#EEF3EC") else Color.parseColor("#1C221B")
        val textSub = if (dark) Color.parseColor("#A4B0A1") else Color.parseColor("#586554")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(bgCol)
            setPadding(52, 88, 52, 64)
        }

        root.addView(TextView(this).apply {
            text = "Pixel Widgets"
            textSize = 30f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
            gravity = Gravity.CENTER
        })
        root.addView(TextView(this).apply {
            text = "Pick a widget to add. Hold it on your home screen anytime to change shape, style & color."
            textSize = 13.5f
            setTextColor(textSub)
            gravity = Gravity.CENTER
            setPadding(12, 10, 12, 56)
        })

        fun widgetCard(title: String, subtitle: String, preview: android.graphics.Bitmap, btnLabel: String, onAdd: () -> Unit): LinearLayout {
            return LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER_HORIZONTAL
                setPadding(40, 38, 40, 38)
                background = GradientDrawable().apply {
                    setColor(cardCol)
                    cornerRadius = 56f
                }
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = 32 }

                addView(ImageView(this@MainActivity).apply {
                    setImageBitmap(preview)
                    layoutParams = LinearLayout.LayoutParams(240, 240).apply { bottomMargin = 20 }
                    scaleType = ImageView.ScaleType.FIT_CENTER
                })
                addView(TextView(this@MainActivity).apply {
                    text = title
                    textSize = 22f
                    typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    setTextColor(textMain)
                })
                addView(TextView(this@MainActivity).apply {
                    text = subtitle
                    textSize = 13f
                    setTextColor(textSub)
                    gravity = Gravity.CENTER
                    setPadding(0, 6, 0, 26)
                })
                addView(Button(this@MainActivity).apply {
                    text = btnLabel
                    isAllCaps = false
                    textSize = 15f
                    setTextColor(if (dark) Color.parseColor("#131A0F") else Color.WHITE)
                    typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    background = GradientDrawable().apply {
                        setColor(pal.primary)
                        cornerRadius = 999f
                    }
                    layoutParams = LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT
                    )
                    setPadding(0, 28, 0, 28)
                    setOnClickListener { onAdd() }
                })
            }
        }

        val dateLabel = SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date())
        val clockPreview = PixelTheme.renderClockBackground("scallop-classic", pal, dateLabel)
        val wxPreview = PixelWeatherWidget.renderWeatherBitmap("pebble", pal, WeatherRepository.getCached(this), false)

        root.addView(widgetCard(
            "Clock",
            "7 shapes · Scallop, Pebble, Clover, Squircle & Digital",
            clockPreview,
            "Add Clock Widget"
        ) {
            pinWidget(PixelClockWidget::class.java)
        })

        root.addView(widgetCard(
            "Weather",
            "7 styles · Pebble, Forecast Card, AQI Gauge, Pill & Badges",
            wxPreview,
            "Add Weather Widget"
        ) {
            pinWidget(PixelWeatherWidget::class.java)
        })

        root.addView(TextView(this).apply {
            text = "A fun idea by Awais Ali"
            textSize = 12f
            setTextColor(textSub)
            gravity = Gravity.CENTER
            setPadding(0, 16, 0, 0)
        })

        WeatherRepository.refreshAsync(this) { ok ->
            if (ok) PixelWeatherWidget.updateAll(this)
        }

        setContentView(root)
    }

    private fun pinWidget(cls: Class<*>) {
        val mgr = AppWidgetManager.getInstance(this)
        val provider = ComponentName(this, cls)
        if (mgr.isRequestPinAppWidgetSupported) {
            mgr.requestPinAppWidget(provider, null, null)
        } else {
            Toast.makeText(
                this,
                "Long-press your home screen → Widgets → Pixel Widgets",
                Toast.LENGTH_LONG
            ).show()
        }
    }
}

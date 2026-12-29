package com.awais.pixelwidgets

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.TextView
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class ClockConfigActivity : Activity() {
    private var appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)

        appWidgetId = intent?.extras?.getInt(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID
        ) ?: AppWidgetManager.INVALID_APPWIDGET_ID

        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        var cfg = PixelTheme.loadConfig(this, appWidgetId, "pixel-scallop")
        val darkUi = PixelTheme.resolveDark(this, "auto")
        val bgCol = if (darkUi) Color.parseColor("#111411") else Color.parseColor("#F5F8F2")
        val cardCol = if (darkUi) Color.parseColor("#1B201B") else Color.WHITE
        val textMain = if (darkUi) Color.parseColor("#EEF3EC") else Color.parseColor("#1C221B")
        val textSub = if (darkUi) Color.parseColor("#A4B0A1") else Color.parseColor("#586554")

        val scroll = ScrollView(this).apply { setBackgroundColor(bgCol) }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(44, 48, 44, 64)
        }
        scroll.addView(root)

        root.addView(TextView(this).apply {
            text = "Customize Clock"
            textSize = 24f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
        })
        root.addView(TextView(this).apply {
            text = "Changes apply only to this clock widget."
            textSize = 12.5f
            setTextColor(textSub)
            setPadding(0, 4, 0, 24)
        })

        val previewImg = ImageView(this).apply {
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 380).apply { bottomMargin = 28 }
            scaleType = ImageView.ScaleType.FIT_CENTER
        }
        root.addView(previewImg)

        val dateLabel = SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date())
        fun refreshPreview() {
            val isDark = PixelTheme.resolveDark(this, cfg.colorMode)
            val pal = PixelTheme.getPalette(this, cfg.palette, isDark)
            previewImg.setImageBitmap(PixelTheme.renderClockBackground(cfg.style, pal, dateLabel))
        }
        refreshPreview()

        fun card(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(34, 28, 34, 28)
            background = GradientDrawable().apply { setColor(cardCol); cornerRadius = 44f }
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = 24 }
        }

        // Shape & Style
        val styleCard = card()
        styleCard.addView(TextView(this).apply {
            text = "Shape & Style"
            textSize = 15f; typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain); setPadding(0, 0, 0, 8)
        })
        val styleGroup = RadioGroup(this)
        PixelTheme.CLOCK_STYLES.forEach { (key, label) ->
            styleGroup.addView(RadioButton(this).apply {
                text = label; tag = key; setTextColor(textMain); isChecked = key == cfg.style
                setOnClickListener { cfg = cfg.copy(style = key); refreshPreview() }
            })
        }
        styleCard.addView(styleGroup)
        root.addView(styleCard)

        // Color Palette
        val palCard = card()
        palCard.addView(TextView(this).apply {
            text = "Accent Color"
            textSize = 15f; typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain); setPadding(0, 0, 0, 8)
        })
        val palGroup = RadioGroup(this)
        PixelTheme.PALETTE_OPTIONS.forEach { (key, label) ->
            palGroup.addView(RadioButton(this).apply {
                text = label; tag = key; setTextColor(textMain); isChecked = key == cfg.palette
                setOnClickListener { cfg = cfg.copy(palette = key); refreshPreview() }
            })
        }
        palCard.addView(palGroup)
        root.addView(palCard)

        // Light / Dark Mode
        val modeCard = card()
        modeCard.addView(TextView(this).apply {
            text = "Appearance"
            textSize = 15f; typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain); setPadding(0, 0, 0, 8)
        })
        val modeGroup = RadioGroup(this).apply { orientation = RadioGroup.HORIZONTAL }
        listOf("auto" to "Auto", "light" to "Light", "dark" to "Dark").forEach { (k, lbl) ->
            modeGroup.addView(RadioButton(this).apply {
                text = lbl; tag = k; setTextColor(textMain); isChecked = k == cfg.colorMode
                setOnClickListener { cfg = cfg.copy(colorMode = k); refreshPreview() }
            })
        }
        modeCard.addView(modeGroup)
        root.addView(modeCard)

        // Apply Button
        val activePal = PixelTheme.getPalette(this, cfg.palette, darkUi)
        root.addView(Button(this).apply {
            text = "Apply to Clock"
            isAllCaps = false
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(if (darkUi) Color.parseColor("#131A0F") else Color.WHITE)
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            background = GradientDrawable().apply { setColor(activePal.primary); cornerRadius = 999f }
            setPadding(0, 30, 0, 30)
            setOnClickListener {
                PixelTheme.saveConfig(this@ClockConfigActivity, appWidgetId, cfg)
                val mgr = AppWidgetManager.getInstance(this@ClockConfigActivity)
                PixelClockWidget.updateOne(this@ClockConfigActivity, mgr, appWidgetId)
                val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                setResult(RESULT_OK, result)
                finish()
            }
        })

        setContentView(scroll)
    }
}

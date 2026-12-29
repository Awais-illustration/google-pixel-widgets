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
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val pal = PixelTheme.activePalette(this)
        val rootScroll = ScrollView(this).apply {
            setBackgroundColor(if (PixelTheme.isDark(this@MainActivity)) Color.parseColor("#121512") else Color.parseColor("#F4F7EF"))
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 56, 48, 72)
        }
        rootScroll.addView(container)

        val textMain = if (PixelTheme.isDark(this)) Color.parseColor("#EEF3EC") else Color.parseColor("#1D231B")
        val textSub = if (PixelTheme.isDark(this)) Color.parseColor("#A4B0A1") else Color.parseColor("#546150")
        val cardBg = if (PixelTheme.isDark(this)) Color.parseColor("#1D221D") else Color.WHITE

        fun sectionCard(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(36, 32, 36, 32)
            background = GradientDrawable().apply {
                setColor(cardBg)
                cornerRadius = 48f
            }
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = 28 }
        }

        fun pillButton(label: String, bg: Int, fg: Int, onClick: () -> Unit): Button = Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(fg)
            textSize = 14f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            background = GradientDrawable().apply {
                setColor(bg)
                cornerRadius = 999f
            }
            setPadding(36, 24, 36, 24)
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = 16 }
            setOnClickListener { onClick() }
        }

        // Header
        container.addView(TextView(this).apply {
            text = "Google Pixel Widgets"
            textSize = 26f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
        })
        container.addView(TextView(this).apply {
            text = "A fun idea by Awais Ali · Add real widgets right to your Android home screen"
            textSize = 13f
            setTextColor(textSub)
            setPadding(0, 6, 0, 32)
        })

        // Add to Home Screen Card
        val addCard = sectionCard()
        addCard.addView(TextView(this).apply {
            text = "1. Add Widgets to Home Screen"
            textSize = 16f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
            setPadding(0, 0, 0, 10)
        })
        addCard.addView(TextView(this).apply {
            text = "Tap any button below to pin the widget directly, or long-press your home screen → Widgets → Pixel Widgets."
            textSize = 12.5f
            setTextColor(textSub)
            setPadding(0, 0, 0, 20)
        })
        addCard.addView(pillButton("➕ Add Pixel Scallop Clock", pal.surface, pal.primary) {
            requestPin(ClockScallopWidget::class.java)
        })
        addCard.addView(pillButton("➕ Add Pixel Stacked Clock", pal.surface, pal.primary) {
            requestPin(ClockStackedWidget::class.java)
        })
        addCard.addView(pillButton("➕ Add Pixel Weather Pebble", pal.surface, pal.primary) {
            requestPin(WeatherPebbleWidget::class.java)
        })
        addCard.addView(pillButton("➕ Add Pixel Weather Pill (Wide)", pal.surface, pal.primary) {
            requestPin(WeatherPillWidget::class.java)
        })
        container.addView(addCard)

        // Palette Card
        val palCard = sectionCard()
        palCard.addView(TextView(this).apply {
            text = "2. Material You Palette"
            textSize = 16f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
            setPadding(0, 0, 0, 12)
        })
        val currentPal = PixelTheme.getPaletteKey(this)
        val palGroup = RadioGroup(this)
        PixelTheme.PALETTE_KEYS.forEach { key ->
            val rb = RadioButton(this).apply {
                text = key.replaceFirstChar { it.uppercase() }
                setTextColor(textMain)
                tag = key
                isChecked = key == currentPal
            }
            palGroup.addView(rb)
        }
        palCard.addView(palGroup)
        container.addView(palCard)

        // Settings Card
        val setCard = sectionCard()
        setCard.addView(TextView(this).apply {
            text = "3. Mode, Units & Location"
            textSize = 16f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setTextColor(textMain)
            setPadding(0, 0, 0, 12)
        })

        val modeGroup = RadioGroup(this).apply { orientation = RadioGroup.HORIZONTAL }
        val currentMode = PixelTheme.getColorMode(this)
        listOf("auto" to "Auto", "light" to "Light", "dark" to "Dark").forEach { (k, lbl) ->
            modeGroup.addView(RadioButton(this).apply {
                text = lbl
                tag = k
                setTextColor(textMain)
                isChecked = k == currentMode
            })
        }
        setCard.addView(modeGroup)

        val unitSwitch = Switch(this).apply {
            text = "Use Fahrenheit (°F)"
            setTextColor(textMain)
            isChecked = PixelTheme.isFahrenheit(this@MainActivity)
            setPadding(0, 18, 0, 18)
        }
        setCard.addView(unitSwitch)

        setCard.addView(TextView(this).apply {
            text = "Custom City (leave blank for auto-detect)"
            textSize = 12f
            setTextColor(textSub)
        })
        val cityInput = EditText(this).apply {
            hint = "Auto-detect your area"
            setText(PixelTheme.getCustomCity(this@MainActivity))
            setTextColor(textMain)
            setHintTextColor(textSub)
        }
        setCard.addView(cityInput)
        container.addView(setCard)

        // Save Button
        container.addView(pillButton("Save & Refresh All Widgets", pal.primary, pal.surface) {
            val selectedPalRb = palGroup.findViewById<RadioButton>(palGroup.checkedRadioButtonId)
            val selectedModeRb = modeGroup.findViewById<RadioButton>(modeGroup.checkedRadioButtonId)
            if (selectedPalRb != null) PixelTheme.setPaletteKey(this, selectedPalRb.tag as String)
            if (selectedModeRb != null) PixelTheme.setColorMode(this, selectedModeRb.tag as String)
            PixelTheme.setFahrenheit(this, unitSwitch.isChecked)
            PixelTheme.setCustomCity(this, cityInput.text.toString())

            updateAllWidgets()
            Toast.makeText(this, "Refreshing widgets…", Toast.LENGTH_SHORT).show()
            WeatherRepository.refreshAsync(this) { ok ->
                runOnUiThread {
                    updateAllWidgets()
                    Toast.makeText(
                        this,
                        if (ok) "Widgets updated with live weather!" else "Saved! (Weather offline)",
                        Toast.LENGTH_SHORT
                    ).show()
                    recreate()
                }
            }
        })

        // Trigger initial weather load
        WeatherRepository.refreshAsync(this) { ok ->
            if (ok) updateAllWidgets()
        }

        setContentView(rootScroll)
    }

    private fun requestPin(cls: Class<*>) {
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

    private fun updateAllWidgets() {
        ClockScallopWidget.updateAll(this)
        ClockStackedWidget.updateAll(this)
        WeatherPebbleWidget.updateAll(this)
        WeatherPillWidget.updateAll(this)
    }
}

package com.awais.pixelwidgets

import android.content.Context
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors

data class HourSlot(val label: String, val tempC: Double, val emoji: String)

data class WeatherSnapshot(
    val city: String,
    val tempC: Double,
    val feelsC: Double,
    val humidity: Int,
    val highC: Double,
    val lowC: Double,
    val wmoCode: Int,
    val isDay: Boolean,
    val aqi: Int,
    val pm25: Double,
    val hourly: List<HourSlot>
) {
    fun label(): String = when (wmoCode) {
        0 -> if (isDay) "Sunny" else "Clear"
        1 -> if (isDay) "Mostly Sunny" else "Mostly Clear"
        2 -> "Partly Cloudy"
        3 -> "Cloudy"
        45, 48 -> "Foggy"
        51, 53, 55 -> "Drizzle"
        61, 63, 65 -> "Rain"
        71, 73, 75, 77 -> "Snow"
        80, 81, 82 -> "Showers"
        95, 96, 99 -> "Storm"
        else -> "Clear"
    }

    fun emoji(): String = emojiFor(wmoCode, isDay)

    companion object {
        fun emojiFor(code: Int, isDay: Boolean = true): String = when (code) {
            0 -> if (isDay) "☀️" else "🌙"
            1 -> if (isDay) "🌤️" else "🌙"
            2 -> if (isDay) "⛅" else "☁️"
            3 -> "☁️"
            45, 48 -> "🌫️"
            51, 53, 55, 61, 63, 65, 80, 81 -> if (isDay) "🌦️" else "🌧️"
            71, 73, 75, 77 -> "❄️"
            82, 95, 96, 99 -> "⛈️"
            else -> if (isDay) "☀️" else "🌙"
        }
    }
}

object WeatherRepository {
    private const val PREFS = "pixel_weather_cache_v2"
    private val executor = Executors.newSingleThreadExecutor()

    fun getCached(context: Context): WeatherSnapshot {
        val sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val rawH = sp.getString("hourly", "") ?: ""
        val hourly = if (rawH.isNotEmpty()) {
            rawH.split("|").mapNotNull { part ->
                val kv = part.split("~")
                if (kv.size == 3) HourSlot(kv[0], kv[1].toDoubleOrNull() ?: 22.0, kv[2]) else null
            }
        } else {
            listOf(
                HourSlot("Now", 22.0, "☀️"),
                HourSlot("1PM", 24.0, "☀️"),
                HourSlot("2PM", 25.0, "🌤️"),
                HourSlot("3PM", 23.0, "⛅")
            )
        }
        return WeatherSnapshot(
            city = sp.getString("city", "Tap to refresh") ?: "Tap to refresh",
            tempC = sp.getFloat("tempC", 22f).toDouble(),
            feelsC = sp.getFloat("feelsC", 21f).toDouble(),
            humidity = sp.getInt("humidity", 50),
            highC = sp.getFloat("highC", 25f).toDouble(),
            lowC = sp.getFloat("lowC", 14f).toDouble(),
            wmoCode = sp.getInt("wmo", 0),
            isDay = sp.getBoolean("isDay", true),
            aqi = sp.getInt("aqi", 52),
            pm25 = sp.getFloat("pm25", 14f).toDouble(),
            hourly = hourly
        )
    }

    private fun saveCache(context: Context, s: WeatherSnapshot) {
        val encodedH = s.hourly.joinToString("|") { "${it.label}~${it.tempC}~${it.emoji}" }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("city", s.city)
            .putFloat("tempC", s.tempC.toFloat())
            .putFloat("feelsC", s.feelsC.toFloat())
            .putInt("humidity", s.humidity)
            .putFloat("highC", s.highC.toFloat())
            .putFloat("lowC", s.lowC.toFloat())
            .putInt("wmo", s.wmoCode)
            .putBoolean("isDay", s.isDay)
            .putInt("aqi", s.aqi)
            .putFloat("pm25", s.pm25.toFloat())
            .putString("hourly", encodedH)
            .apply()
    }

    fun refreshAsync(context: Context, customCity: String = "", onDone: (Boolean) -> Unit) {
        val appCtx = context.applicationContext
        executor.execute {
            try {
                val q = customCity.trim()
                val (name, lat, lon) = if (q.isNotEmpty()) {
                    val enc = URLEncoder.encode(q, "UTF-8")
                    val geo = httpGetJson("https://geocoding-api.open-meteo.com/v1/search?name=$enc&count=1&format=json")
                    val results = geo.optJSONArray("results")
                    if (results == null || results.length() == 0) throw IllegalStateException("City not found")
                    val c = results.getJSONObject(0)
                    Triple(c.optString("name", q), c.getDouble("latitude"), c.getDouble("longitude"))
                } else {
                    val ip = httpGetJson("https://ipwho.is/")
                    if (!ip.optBoolean("success", false)) throw IllegalStateException("Location unavailable")
                    Triple(ip.optString("city", "Local Area"), ip.getDouble("latitude"), ip.getDouble("longitude"))
                }

                val wUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon" +
                    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code" +
                    "&hourly=temperature_2m,weather_code" +
                    "&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1"
                val wx = httpGetJson(wUrl)
                val cur = wx.getJSONObject("current")
                val daily = wx.getJSONObject("daily")
                val hObj = wx.getJSONObject("hourly")
                val hTimes = hObj.getJSONArray("time")
                val hTemps = hObj.getJSONArray("temperature_2m")
                val hCodes = hObj.getJSONArray("weather_code")

                val curHour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
                val slots = mutableListOf<HourSlot>()
                for (i in 0 until 4) {
                    val idx = (curHour + i).coerceAtMost(hTimes.length() - 1)
                    val iso = hTimes.getString(idx)
                    val hr = iso.substring(11, 13).toIntOrNull() ?: 0
                    val lbl = if (i == 0) "Now" else "${if (hr % 12 == 0) 12 else hr % 12}${if (hr >= 12) "PM" else "AM"}"
                    slots.add(HourSlot(lbl, hTemps.getDouble(idx), WeatherSnapshot.emojiFor(hCodes.getInt(idx))))
                }

                var aqi = 50
                var pm25 = 12.0
                try {
                    val aq = httpGetJson("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=$lat&longitude=$lon&current=us_aqi,pm2_5")
                    val ac = aq.getJSONObject("current")
                    aqi = ac.optInt("us_aqi", 50)
                    pm25 = ac.optDouble("pm2_5", 12.0)
                } catch (_: Exception) {}

                val snap = WeatherSnapshot(
                    city = name,
                    tempC = cur.getDouble("temperature_2m"),
                    feelsC = cur.optDouble("apparent_temperature", cur.getDouble("temperature_2m")),
                    humidity = cur.optInt("relative_humidity_2m", 50),
                    highC = daily.getJSONArray("temperature_2m_max").getDouble(0),
                    lowC = daily.getJSONArray("temperature_2m_min").getDouble(0),
                    wmoCode = cur.getInt("weather_code"),
                    isDay = cur.optInt("is_day", 1) == 1,
                    aqi = aqi,
                    pm25 = pm25,
                    hourly = slots
                )
                saveCache(appCtx, snap)
                onDone(true)
            } catch (_: Exception) {
                onDone(false)
            }
        }
    }

    private fun httpGetJson(urlStr: String): JSONObject {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 8000
            readTimeout = 8000
            setRequestProperty("User-Agent", "GooglePixelWidgetsAndroid/2.0")
        }
        try {
            val code = conn.responseCode
            if (code !in 200..299) throw IllegalStateException("HTTP $code")
            val text = conn.inputStream.bufferedReader().use { it.readText() }
            return JSONObject(text)
        } finally {
            conn.disconnect()
        }
    }
}

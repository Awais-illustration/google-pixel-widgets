package com.awais.pixelwidgets

import android.content.Context
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors

data class WeatherSnapshot(
    val city: String,
    val tempC: Double,
    val highC: Double,
    val lowC: Double,
    val wmoCode: Int,
    val isDay: Boolean,
    val aqi: Int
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

    fun emoji(): String = when (wmoCode) {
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

object WeatherRepository {
    private const val PREFS = "pixel_weather_cache"
    private val executor = Executors.newSingleThreadExecutor()

    fun getCached(context: Context): WeatherSnapshot {
        val sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        return WeatherSnapshot(
            city = sp.getString("city", "Tap to load") ?: "Tap to load",
            tempC = sp.getFloat("tempC", 22f).toDouble(),
            highC = sp.getFloat("highC", 25f).toDouble(),
            lowC = sp.getFloat("lowC", 14f).toDouble(),
            wmoCode = sp.getInt("wmo", 0),
            isDay = sp.getBoolean("isDay", true),
            aqi = sp.getInt("aqi", 50)
        )
    }

    private fun saveCache(context: Context, s: WeatherSnapshot) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("city", s.city)
            .putFloat("tempC", s.tempC.toFloat())
            .putFloat("highC", s.highC.toFloat())
            .putFloat("lowC", s.lowC.toFloat())
            .putInt("wmo", s.wmoCode)
            .putBoolean("isDay", s.isDay)
            .putInt("aqi", s.aqi)
            .apply()
    }

    fun refreshAsync(context: Context, onDone: (Boolean) -> Unit) {
        val appCtx = context.applicationContext
        executor.execute {
            try {
                val customCity = PixelTheme.getCustomCity(appCtx)
                val (name, lat, lon) = if (customCity.isNotEmpty()) {
                    val encoded = URLEncoder.encode(customCity, "UTF-8")
                    val geo = httpGetJson("https://geocoding-api.open-meteo.com/v1/search?name=$encoded&count=1&format=json")
                    val results = geo.optJSONArray("results")
                    if (results == null || results.length() == 0) throw IllegalStateException("City not found")
                    val c = results.getJSONObject(0)
                    Triple(c.optString("name", customCity), c.getDouble("latitude"), c.getDouble("longitude"))
                } else {
                    val ip = httpGetJson("https://ipwho.is/")
                    if (!ip.optBoolean("success", false)) throw IllegalStateException("Location unavailable")
                    Triple(ip.optString("city", "Local Area"), ip.getDouble("latitude"), ip.getDouble("longitude"))
                }

                val wUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon" +
                    "&current=temperature_2m,is_day,weather_code" +
                    "&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1"
                val wx = httpGetJson(wUrl)
                val cur = wx.getJSONObject("current")
                val daily = wx.getJSONObject("daily")

                val aqi = try {
                    val aq = httpGetJson("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=$lat&longitude=$lon&current=us_aqi")
                    aq.getJSONObject("current").optInt("us_aqi", 50)
                } catch (_: Exception) {
                    50
                }

                val snap = WeatherSnapshot(
                    city = name,
                    tempC = cur.getDouble("temperature_2m"),
                    highC = daily.getJSONArray("temperature_2m_max").getDouble(0),
                    lowC = daily.getJSONArray("temperature_2m_min").getDouble(0),
                    wmoCode = cur.getInt("weather_code"),
                    isDay = cur.optInt("is_day", 1) == 1,
                    aqi = aqi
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
            setRequestProperty("User-Agent", "GooglePixelWidgetsAndroid/1.0")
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

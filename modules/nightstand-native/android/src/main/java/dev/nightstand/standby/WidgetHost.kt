package dev.nightstand.standby

import android.appwidget.AppWidgetHost
import android.content.Context

/** One AppWidgetHost for the whole app. Widget ids are stored by the JS side. */
object WidgetHost {
  const val HOST_ID = 0x4E53 // "NS"

  @Volatile private var host: AppWidgetHost? = null

  fun get(context: Context): AppWidgetHost =
    host ?: synchronized(this) {
      host ?: AppWidgetHost(context.applicationContext, HOST_ID).also { host = it }
    }
}

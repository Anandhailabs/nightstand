package dev.nightstand.standby

import android.app.Activity
import android.app.AlarmManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import android.view.WindowManager
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val REQ_PICK = 0x4E01
private const val REQ_CONFIGURE = 0x4E02
private const val REQ_BIND = 0x4E03

class NightstandNativeModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private var pendingPick: Promise? = null
  private var pendingId = -1

  override fun definition() = ModuleDefinition {
    Name("NightstandNative")

    // Next alarm from any clock app, in epoch ms, or null.
    Function("getNextAlarm") {
      val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      am.nextAlarmClock?.triggerTime?.toDouble()
    }

    // Show the display over the lock screen and keep the screen on while it is open.
    Function("setShowOverLockscreen") { on: Boolean ->
      val activity = appContext.currentActivity ?: return@Function
      activity.runOnUiThread {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
          activity.setShowWhenLocked(on)
          activity.setTurnScreenOn(on)
        }
        if (on) {
          activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
          activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
      }
    }

    Function("isIgnoringBatteryOptimizations") {
      val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
      pm.isIgnoringBatteryOptimizations(context.packageName)
    }

    Function("requestIgnoreBatteryOptimizations") {
      val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
        .setData(Uri.parse("package:${context.packageName}"))
      startFromActivity(intent)
    }

    // "Open when charging" without the screen saver. See ChargeWatcherService.
    Function("isAutoStartOn") { ChargeWatcherService.isEnabled(context) }

    Function("setAutoStart") { on: Boolean -> ChargeWatcherService.setEnabled(context, on) }

    Function("canOpenOverOtherApps") {
      Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(context)
    }

    Function("requestOpenOverOtherApps") {
      startFromActivity(
        Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION).setData(Uri.parse("package:${context.packageName}")),
      )
    }

    Function("openScreenSaverSettings") {
      startFromActivity(Intent(Settings.ACTION_DREAM_SETTINGS))
    }

    // True or false when Android tells us, null when the setting cannot be read on this phone.
    Function("isScreenSaverSelected") {
      try {
        val value = Settings.Secure.getString(context.contentResolver, "screensaver_components")
        value?.contains(context.packageName)
      } catch (e: Exception) {
        null
      }
    }

    // Opens the system widget picker, then the widget's own setup screen if it has one.
    // Resolves with the new widget id, or null if the person backed out.
    AsyncFunction("pickWidget") { promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null) {
        promise.resolve(null)
        return@AsyncFunction
      }
      pendingPick?.resolve(null)
      pendingPick = promise
      pendingId = WidgetHost.get(context).allocateAppWidgetId()
      val intent = Intent(AppWidgetManager.ACTION_APPWIDGET_PICK)
        .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, pendingId)
      activity.startActivityForResult(intent, REQ_PICK)
    }

    // Every installed app widget, for Nightstand's own picker. Many phones no longer ship
    // the system picker (ACTION_APPWIDGET_PICK), so we do not rely on it.
    Function("getWidgetProviders") {
      val am = AppWidgetManager.getInstance(context)
      val pm = context.packageManager
      am.installedProviders.map { info ->
        val app = try {
          pm.getApplicationLabel(pm.getApplicationInfo(info.provider.packageName, 0)).toString()
        } catch (e: Exception) {
          info.provider.packageName
        }
        mapOf(
          "provider" to info.provider.flattenToString(),
          "label" to info.loadLabel(pm).toString(),
          "app" to app,
          "minWidth" to info.minWidth / context.resources.displayMetrics.density,
          "minHeight" to info.minHeight / context.resources.displayMetrics.density,
        )
      }.sortedWith(compareBy({ it["app"] as String }, { it["label"] as String }))
    }

    // Binds the chosen widget (asking the person once if Android needs it), then runs its setup.
    // Resolves with the new widget id, or null if the person backed out.
    AsyncFunction("addWidget") { provider: String, promise: Promise ->
      val activity = appContext.currentActivity
      val component = ComponentName.unflattenFromString(provider)
      if (activity == null || component == null) {
        promise.resolve(null)
        return@AsyncFunction
      }
      pendingPick?.resolve(null)
      pendingPick = promise
      val host = WidgetHost.get(context)
      host.startListening()
      pendingId = host.allocateAppWidgetId()
      val am = AppWidgetManager.getInstance(context)
      if (am.bindAppWidgetIdIfAllowed(pendingId, component)) {
        configureOrFinish(activity)
      } else {
        val intent = Intent(AppWidgetManager.ACTION_APPWIDGET_BIND)
          .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, pendingId)
          .putExtra(AppWidgetManager.EXTRA_APPWIDGET_PROVIDER, component)
        activity.startActivityForResult(intent, REQ_BIND)
      }
    }

    Function("removeWidget") { id: Int ->
      WidgetHost.get(context).deleteAppWidgetId(id)
    }

    Function("getWidgetLabel") { id: Int ->
      AppWidgetManager.getInstance(context).getAppWidgetInfo(id)
        ?.loadLabel(context.packageManager)
        ?.toString()
    }

    OnCreate { safeListen(true) }
    OnActivityEntersForeground { safeListen(true) }
    OnActivityEntersBackground { safeListen(false) }

    OnActivityResult { activity, payload ->
      when (payload.requestCode) {
        REQ_PICK -> onPicked(activity, payload.resultCode, payload.data)
        REQ_CONFIGURE -> finishPick(payload.resultCode == Activity.RESULT_OK)
        REQ_BIND -> if (payload.resultCode == Activity.RESULT_OK) configureOrFinish(activity) else finishPick(false)
      }
    }

    View(HostedWidgetView::class) {
      Prop("widgetId") { view: HostedWidgetView, id: Int -> view.setWidgetId(id) }
      Prop("nightTint") { view: HostedWidgetView, on: Boolean -> view.setNightTint(on) }
    }
  }

  private fun onPicked(activity: Activity, resultCode: Int, data: Intent?) {
    if (resultCode != Activity.RESULT_OK) return finishPick(false)
    val id = data?.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, pendingId) ?: pendingId
    pendingId = id
    val info = AppWidgetManager.getInstance(context).getAppWidgetInfo(id) ?: return finishPick(false)
    if (info.configure == null) return finishPick(true)
    try {
      WidgetHost.get(context).startAppWidgetConfigureActivityForResult(activity, id, 0, REQ_CONFIGURE, null)
    } catch (e: Exception) {
      // Some widgets refuse to be configured by a third-party host; add them unconfigured.
      finishPick(true)
    }
  }

  private fun configureOrFinish(activity: Activity) {
    val info = AppWidgetManager.getInstance(context).getAppWidgetInfo(pendingId) ?: return finishPick(false)
    if (info.configure == null) return finishPick(true)
    try {
      WidgetHost.get(context).startAppWidgetConfigureActivityForResult(activity, pendingId, 0, REQ_CONFIGURE, null)
    } catch (e: Exception) {
      finishPick(true)
    }
  }

  private fun safeListen(on: Boolean) {
    try {
      val host = WidgetHost.get(appContext.reactContext ?: return)
      if (on) host.startListening() else host.stopListening()
    } catch (e: Exception) {
      // The host can refuse while the app is starting; the next foreground retries.
    }
  }

  private fun finishPick(ok: Boolean) {
    val promise = pendingPick ?: return
    pendingPick = null
    if (ok) {
      promise.resolve(pendingId)
    } else {
      if (pendingId >= 0) WidgetHost.get(context).deleteAppWidgetId(pendingId)
      promise.resolve(null)
    }
    pendingId = -1
  }

  private fun startFromActivity(intent: Intent) {
    val activity = appContext.currentActivity
    if (activity != null) {
      activity.startActivity(intent)
    } else {
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
  }
}

package dev.nightstand.standby

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.Log

/**
 * "Open when charging" without the system screen saver: a small foreground service that
 * listens for the charger and opens the Nightstand display. Android only lets a background
 * app open a screen when it may draw over other apps, so without that permission it posts
 * a notification to tap instead.
 */
class ChargeWatcherService : Service() {
  private val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
      if (intent.action == Intent.ACTION_POWER_CONNECTED) openDisplay(context)
    }
  }

  override fun onCreate() {
    super.onCreate()
    ensureChannels(this)
    val notification = notification(this, CHANNEL_IDLE, "Nightstand opens when you start charging", null, Notification.PRIORITY_MIN)
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(ID_IDLE, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(ID_IDLE, notification)
    }
    val filter = IntentFilter(Intent.ACTION_POWER_CONNECTED)
    if (Build.VERSION.SDK_INT >= 33) {
      registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
    } else {
      registerReceiver(receiver, filter)
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int = START_STICKY

  override fun onDestroy() {
    try {
      unregisterReceiver(receiver)
    } catch (e: Exception) {
      // Not registered.
    }
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  companion object {
    private const val TAG = "NightstandCharge"
    private const val PREFS = "nightstand"
    private const val KEY_AUTO = "autoStart"
    private const val CHANNEL_IDLE = "nightstand.idle"
    private const val CHANNEL_OPEN = "nightstand.open"
    private const val ID_IDLE = 0x4E10
    private const val ID_OPEN = 0x4E11

    fun isEnabled(context: Context): Boolean =
      context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(KEY_AUTO, false)

    fun setEnabled(context: Context, on: Boolean) {
      context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean(KEY_AUTO, on).apply()
      if (on) start(context) else context.stopService(Intent(context, ChargeWatcherService::class.java))
    }

    fun start(context: Context) {
      val intent = Intent(context, ChargeWatcherService::class.java)
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(intent) else context.startService(intent)
      } catch (e: Exception) {
        Log.w(TAG, "Could not start the charge watcher", e)
      }
    }

    private fun displayIntent(context: Context): Intent =
      Intent(Intent.ACTION_VIEW, Uri.parse("nightstand://standby"))
        .setPackage(context.packageName)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)

    fun openDisplay(context: Context) {
      val canOpen = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(context)
      if (canOpen) {
        try {
          context.startActivity(displayIntent(context))
          return
        } catch (e: Exception) {
          Log.w(TAG, "Could not open the display, falling back to a notification", e)
        }
      }
      val tap = PendingIntent.getActivity(
        context, 0, displayIntent(context),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
      val n = notification(context, CHANNEL_OPEN, "Charging. Tap to open Nightstand", tap, Notification.PRIORITY_HIGH)
      (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).notify(ID_OPEN, n)
    }

    private fun ensureChannels(context: Context) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
      val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      nm.createNotificationChannel(NotificationChannel(CHANNEL_IDLE, "Ready for charging", NotificationManager.IMPORTANCE_MIN))
      nm.createNotificationChannel(NotificationChannel(CHANNEL_OPEN, "Open when charging", NotificationManager.IMPORTANCE_HIGH))
    }

    @Suppress("DEPRECATION")
    private fun notification(context: Context, channel: String, text: String, tap: PendingIntent?, priority: Int): Notification {
      ensureChannels(context)
      val b = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, channel) else Notification.Builder(context).setPriority(priority)
      b.setSmallIcon(context.applicationInfo.icon)
        .setContentTitle("Nightstand")
        .setContentText(text)
        .setOngoing(tap == null)
        .setAutoCancel(tap != null)
      if (tap != null) b.setContentIntent(tap)
      return b.build()
    }
  }
}

/** Starts the charge watcher again after a restart or an app update, if it was on. */
class ChargeWatcherBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (ChargeWatcherService.isEnabled(context)) ChargeWatcherService.start(context)
  }
}

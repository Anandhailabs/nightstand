package dev.nightstand.standby

import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.service.dreams.DreamService
import android.util.Log
import android.view.View

/**
 * The supported way into "charging and idle" on every Android phone: a screen saver.
 * It opens the React Native display (nightstand://standby), which shows itself over the
 * lock screen, then finishes so the dream window does not cover it.
 */
class NightstandDreamService : DreamService() {
  private val handler = Handler(Looper.getMainLooper())

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    isInteractive = false
    isFullscreen = true
    isScreenBright = false
    setContentView(View(this).apply { setBackgroundColor(Color.BLACK) })
  }

  override fun onDreamingStarted() {
    super.onDreamingStarted()
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse("nightstand://standby"))
      .setPackage(packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      .putExtra(EXTRA_FROM_DREAM, true)
    try {
      startActivity(intent)
    } catch (e: Exception) {
      Log.w(TAG, "Could not open the Nightstand display", e)
    }
    // Give the activity a moment to come up before the dream window goes away.
    handler.postDelayed({ finish() }, 600)
  }

  override fun onDetachedFromWindow() {
    handler.removeCallbacksAndMessages(null)
    super.onDetachedFromWindow()
  }

  companion object {
    const val EXTRA_FROM_DREAM = "dev.nightstand.FROM_DREAM"
    private const val TAG = "NightstandDream"
  }
}

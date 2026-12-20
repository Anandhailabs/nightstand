package dev.nightstand.standby

import android.appwidget.AppWidgetHostView
import android.appwidget.AppWidgetManager
import android.content.Context
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Outline
import android.graphics.Paint
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.view.ViewOutlineProvider
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/**
 * Shows any app's home screen widget inside a Nightstand tile.
 * Clipped to radius-xl; at night it is tinted red, because third-party widgets
 * cannot read our night tokens.
 */
class HostedWidgetView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true

  private var widgetId = -1
  private var hostView: AppWidgetHostView? = null
  private val density = resources.displayMetrics.density

  init {
    clipToOutline = true
    outlineProvider = object : ViewOutlineProvider() {
      override fun getOutline(view: View, outline: Outline) {
        outline.setRoundRect(0, 0, view.width, view.height, 28 * density)
      }
    }
  }

  fun setWidgetId(id: Int) {
    if (id == widgetId) return
    widgetId = id
    removeAllViews()
    hostView = null
    if (id < 0) return
    val info = AppWidgetManager.getInstance(context).getAppWidgetInfo(id) ?: return
    val host = WidgetHost.get(context)
    try {
      host.startListening()
    } catch (e: Exception) {
      // Already listening, or not allowed yet.
    }
    val view = host.createView(context.applicationContext, id, info)
    view.setPadding(0, 0, 0, 0)
    addView(view, LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
    hostView = view
    reportSize(width, height)
  }

  fun setNightTint(on: Boolean) {
    if (!on) {
      setLayerType(LAYER_TYPE_NONE, null)
      return
    }
    // Luminance into the red channel only: every pixel becomes a shade of red.
    val m = ColorMatrix(
      floatArrayOf(
        0.30f, 0.59f, 0.11f, 0f, 0f,
        0f, 0f, 0f, 0f, 0f,
        0f, 0f, 0f, 0f, 0f,
        0f, 0f, 0f, 1f, 0f,
      ),
    )
    setLayerType(LAYER_TYPE_HARDWARE, Paint().apply { colorFilter = ColorMatrixColorFilter(m) })
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    reportSize(w, h)
  }

  @Suppress("DEPRECATION")
  private fun reportSize(w: Int, h: Int) {
    val view = hostView ?: return
    if (w <= 0 || h <= 0) return
    val wDp = (w / density).toInt()
    val hDp = (h / density).toInt()
    view.updateAppWidgetSize(Bundle(), wDp, hDp, wDp, hDp)
  }
}

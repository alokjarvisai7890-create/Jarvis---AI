package com.jarvis.assistant

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.webChromeClient = WebChromeClient()
        web.webViewClient = WebViewClient()
        web.addJavascriptInterface(JarvisBridge(), "AndroidJarvis")
        web.loadUrl("file:///android_asset/index.html")
    }

    inner class JarvisBridge {
        @JavascriptInterface
        fun openApp(id: String) {
            runOnUiThread { launchRequestedApp(id) }
        }
    }

    private fun launchRequestedApp(id: String) {
        try {
            when (id.lowercase()) {
                "camera" -> startActivity(Intent("android.media.action.IMAGE_CAPTURE"))
                "phone" -> startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:")))
                "settings" -> startActivity(Intent(android.provider.Settings.ACTION_SETTINGS))
                "gallery" -> {
                    val i = Intent(Intent.ACTION_GET_CONTENT).apply { type = "image/*" }
                    startActivity(Intent.createChooser(i, "Gallery kholo"))
                }
                "calculator" -> {
                    val candidates = listOf(
                        "com.google.android.calculator",
                        "com.sec.android.app.popupcalculator",
                        "com.miui.calculator"
                    )
                    val intent = candidates.firstNotNullOfOrNull { packageManager.getLaunchIntentForPackage(it) }
                        ?: Intent(Intent.ACTION_MAIN).addCategory("android.intent.category.APP_CALCULATOR")
                    startActivity(intent)
                }
                else -> {
                    val pkg = when (id.lowercase()) {
                        "youtube" -> "com.google.android.youtube"
                        "whatsapp" -> "com.whatsapp"
                        "chrome" -> "com.android.chrome"
                        "maps" -> "com.google.android.apps.maps"
                        "instagram" -> "com.instagram.android"
                        "freefireindia" -> "com.garena.game.ffi"
                        else -> ""
                    }
                    val launch = if (pkg.isNotEmpty()) packageManager.getLaunchIntentForPackage(pkg) else null
                    if (launch != null) startActivity(launch)
                    else {
                        Toast.makeText(this, "Ye app phone mein install nahi hai.", Toast.LENGTH_LONG).show()
                        if (id == "freefireindia") {
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.garena.game.ffi")))
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Toast.makeText(this, "App open nahi ho paaya. App installed hai aur enabled hai, check karo.", Toast.LENGTH_LONG).show()
        }
    }

    @Deprecated("Deprecated in Android")
    override fun onBackPressed() {
        if (::web.isInitialized && web.canGoBack()) web.goBack() else super.onBackPressed()
    }
}
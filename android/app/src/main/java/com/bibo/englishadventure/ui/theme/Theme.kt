package com.bibo.englishadventure.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val CreamBg = Color(0xFFFFF9EE)
val NavyInk = Color(0xFF1E3A5F)
val SlateBody = Color(0xFF1E293B)
val BiboOrange = Color(0xFFFF8A00)
val PlayTeal = Color(0xFF14B8A6)
val StarYellow = Color(0xFFFACC15)
val SkyBlue = Color(0xFF0284C7)
val EmeraldGreen = Color(0xFF10B981)
val SoftCreamBorder = Color(0xFFE2D5BE)

fun parseHexColor(hex: String, fallback: Color = Color.White): Color {
    return try {
        Color(android.graphics.Color.parseColor(hex))
    } catch (_: Exception) {
        fallback
    }
}

private val BiboColorScheme = lightColorScheme(
    primary = BiboOrange,
    secondary = PlayTeal,
    tertiary = StarYellow,
    background = CreamBg,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = SlateBody,
    onSurface = SlateBody
)

@Composable
fun BiboAdventureTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = BiboColorScheme,
        content = content
    )
}

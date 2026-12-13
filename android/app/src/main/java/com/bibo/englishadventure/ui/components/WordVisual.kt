package com.bibo.englishadventure.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.parseHexColor

fun wordEmoji(wordId: String): String = when (wordId) {
    "cat" -> "🐱"
    "dog" -> "🐶"
    "cow" -> "🐮"
    "sheep" -> "🐑"
    "lion" -> "🦁"
    "elephant" -> "🐘"
    "bird" -> "🐦"
    "fish" -> "🐠"
    "rabbit" -> "🐰"
    "horse" -> "🐴"
    "apple" -> "🍎"
    "banana" -> "🍌"
    "orange" -> "🍊"
    "strawberry" -> "🍓"
    "watermelon" -> "🍉"
    "grapes" -> "🍇"
    "car" -> "🚗"
    "bus" -> "🚌"
    "bicycle" -> "🚲"
    "airplane" -> "✈️"
    "train" -> "🚂"
    "head" -> "🙂"
    "eyes" -> "👀"
    "nose" -> "👃"
    "mouth" -> "👄"
    "hand" -> "✋"
    "foot" -> "🦶"
    "mother" -> "👩"
    "father" -> "👨"
    "baby" -> "👶"
    "brother" -> "👦"
    "sister" -> "👧"
    "ball" -> "⚽"
    "chair" -> "🪑"
    "bed" -> "🛏️"
    "book" -> "📖"
    "cup" -> "🥤"
    "shoes" -> "👟"
    else -> "⭐"
}

@Composable
fun WordArtwork(
    word: VocabWord,
    size: Dp = 84.dp,
    emojiFontSize: TextUnit = 48.sp
) {
    if (word.colorHex != null) {
        val swatch = parseHexColor(word.colorHex, Color.White)
        Box(
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(swatch)
                .border(4.dp, NavyInk, CircleShape)
        )
    } else {
        Box(
            modifier = Modifier.size(size),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = wordEmoji(word.id),
                fontSize = emojiFontSize
            )
        }
    }
}

@Composable
fun BiboSpeechBubble(
    darijaText: String,
    englishText: String? = null,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(22.dp),
        color = Color(0xFFFFF4DC),
        border = BorderStroke(3.dp, NavyInk)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFBAE6FD))
                    .border(2.dp, NavyInk, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(text = "🦉", fontSize = 26.sp)
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = darijaText,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = NavyInk
                )
                if (!englishText.isNullOrBlank()) {
                    Text(
                        text = englishText,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0284C7)
                    )
                }
            }
        }
    }
}

package com.bibo.englishadventure.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.model.ChildProgressState
import com.bibo.englishadventure.model.StickerReward
import com.bibo.englishadventure.ui.components.wordEmoji
import com.bibo.englishadventure.ui.theme.CreamBg
import com.bibo.englishadventure.ui.theme.EmeraldGreen
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.StarYellow

@Composable
fun RewardsScreen(
    stickers: List<StickerReward>,
    progress: ChildProgressState,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBg)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier.clickable { onBack() }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = NavyInk)
                    Text("Home", fontWeight = FontWeight.Bold, color = NavyInk)
                }
            }

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = StarYellow,
                border = BorderStroke(3.dp, NavyInk)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(Icons.Default.Star, contentDescription = null, tint = NavyInk)
                    Text("${progress.stars} Stars", fontWeight = FontWeight.ExtraBold, color = NavyInk)
                }
            }
        }

        Text("Sticker Album", fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(bottom = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(stickers, key = { it.id }) { sticker ->
                val unlocked = progress.stars >= sticker.requiredStars || progress.unlockedStickers.contains(sticker.id)
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = if (unlocked) Color.White else Color(0xFFF1F5F9),
                    border = BorderStroke(3.dp, if (unlocked) EmeraldGreen else Color(0xFFCBD5E1))
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        if (unlocked) {
                            Text(wordEmoji(sticker.iconKey), fontSize = 48.sp)
                        } else {
                            Icon(Icons.Default.Lock, contentDescription = "Locked", tint = Color(0xFF94A3B8))
                        }
                        Text(sticker.titleEn, fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                        Text(sticker.titleDarija, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                        Text(
                            text = if (unlocked) "Unlocked!" else "Need ${sticker.requiredStars} ⭐",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (unlocked) EmeraldGreen else Color(0xFF64748B)
                        )
                    }
                }
            }
        }
    }
}

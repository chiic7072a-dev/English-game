package com.bibo.englishadventure.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.SportsEsports
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.model.ChildProgressState
import com.bibo.englishadventure.model.WorldCategory
import com.bibo.englishadventure.ui.components.WordArtwork
import com.bibo.englishadventure.ui.theme.BiboOrange
import com.bibo.englishadventure.ui.theme.CreamBg
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.PlayTeal
import com.bibo.englishadventure.ui.theme.StarYellow
import com.bibo.englishadventure.ui.theme.parseHexColor

@Composable
fun HomeScreen(
    worlds: List<WorldCategory>,
    progress: ChildProgressState,
    onQuickPlay: () -> Unit,
    onSelectWorld: (WorldCategory) -> Unit,
    onOpenMiniGames: () -> Unit,
    onOpenRewards: () -> Unit,
    onOpenParent: () -> Unit,
    onToggleSound: () -> Unit,
    onSpeakWelcome: () -> Unit
) {
    val totalWords = worlds.sumOf { it.words.size }
    val learnedWords = worlds.sumOf { w -> w.words.count { progress.words[it.id]?.learned == true } }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBg),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = StarYellow,
                    border = BorderStroke(3.dp, NavyInk),
                    modifier = Modifier.clickable { onOpenRewards() }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(Icons.Default.Star, contentDescription = "Stars", tint = NavyInk)
                        Text(
                            text = "${progress.stars}",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 18.sp,
                            color = NavyInk
                        )
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = if (progress.settings.soundEnabled) Color.White else Color(0xFFE2E8F0),
                        border = BorderStroke(3.dp, NavyInk),
                        modifier = Modifier.clickable { onToggleSound() }
                    ) {
                        Box(modifier = Modifier.padding(12.dp)) {
                            Icon(
                                imageVector = if (progress.settings.soundEnabled) Icons.Default.VolumeUp else Icons.Default.VolumeOff,
                                contentDescription = "Toggle Sound",
                                tint = NavyInk
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(3.dp, NavyInk),
                        modifier = Modifier.clickable { onOpenParent() }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(Icons.Default.Lock, contentDescription = "Parent Area", tint = NavyInk, modifier = Modifier.size(18.dp))
                            Text("Parents", fontWeight = FontWeight.Bold, color = NavyInk, fontSize = 14.sp)
                        }
                    }
                }
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(28.dp),
                color = Color.White,
                border = BorderStroke(4.dp, NavyInk),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(22.dp),
                            color = Color(0xFFFFF4DC),
                            border = BorderStroke(3.dp, NavyInk),
                            modifier = Modifier
                                .size(82.dp)
                                .clickable { onSpeakWelcome() }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("🦉", fontSize = 44.sp)
                            }
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "My Little English Adventure",
                                fontSize = 24.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = NavyInk
                            )
                            Text(
                                text = "$learnedWords / $totalWords words learned",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF64748B)
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = CreamBg,
                        border = BorderStroke(2.dp, NavyInk),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onSpeakWelcome() }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "أهلاً! أنا بيبو! يالله نتعلمو الإنجليزية!",
                                fontSize = 17.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = NavyInk,
                                modifier = Modifier.weight(1f)
                            )
                            Icon(Icons.Default.VolumeUp, contentDescription = "Speak", tint = BiboOrange)
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = onQuickPlay,
                            colors = ButtonDefaults.buttonColors(containerColor = BiboOrange),
                            shape = RoundedCornerShape(20.dp),
                            border = BorderStroke(3.dp, NavyInk),
                            modifier = Modifier
                                .weight(1.3f)
                                .height(60.dp)
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(28.dp))
                            Spacer(Modifier.size(6.dp))
                            Text("PLAY", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                        }

                        Button(
                            onClick = onOpenMiniGames,
                            colors = ButtonDefaults.buttonColors(containerColor = PlayTeal),
                            shape = RoundedCornerShape(20.dp),
                            border = BorderStroke(3.dp, NavyInk),
                            modifier = Modifier
                                .weight(1f)
                                .height(60.dp)
                        ) {
                            Icon(Icons.Default.SportsEsports, contentDescription = null)
                            Spacer(Modifier.size(6.dp))
                            Text("Games", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Learning Worlds",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = NavyInk
                )
                Text(
                    text = "اختار عالم باش تبدا!",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF475569)
                )
            }
        }

        items(worlds, key = { it.id }) { world ->
            val learnedInWorld = world.words.count { progress.words[it.id]?.learned == true }
            val fraction = if (world.words.isEmpty()) 0f else learnedInWorld.toFloat() / world.words.size
            val bg = parseHexColor(world.themeBgHex, Color.White)
            val accent = parseHexColor(world.themeAccentHex, BiboOrange)

            Surface(
                shape = RoundedCornerShape(24.dp),
                color = bg,
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onSelectWorld(world) }
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = world.englishTitle,
                                fontSize = 22.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = NavyInk
                            )
                            Text(
                                text = "$learnedInWorld / ${world.words.size} learned",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF475569)
                            )
                        }
                        Text(
                            text = world.darijaTitle,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = NavyInk
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        world.words.take(4).forEach { w ->
                            Box(
                                modifier = Modifier
                                    .size(62.dp)
                                    .clip(CircleShape)
                                    .background(Color.White)
                                    .border(2.dp, NavyInk, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                WordArtwork(word = w, size = 46.dp, emojiFontSize = 28.sp)
                            }
                        }
                    }

                    LinearProgressIndicator(
                        progress = { fraction },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(10.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .border(1.5.dp, NavyInk, RoundedCornerShape(8.dp)),
                        color = accent,
                        trackColor = Color.White
                    )
                }
            }
        }
    }
}

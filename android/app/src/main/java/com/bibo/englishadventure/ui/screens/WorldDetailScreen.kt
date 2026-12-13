package com.bibo.englishadventure.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.model.WorldCategory
import com.bibo.englishadventure.ui.components.WordArtwork
import com.bibo.englishadventure.ui.theme.BiboOrange
import com.bibo.englishadventure.ui.theme.EmeraldGreen
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.parseHexColor

@Composable
fun WorldDetailScreen(
    world: WorldCategory,
    progress: ChildProgressState,
    onStartLesson: (List<VocabWord>) -> Unit,
    onTapWord: (VocabWord) -> Unit,
    onBack: () -> Unit
) {
    val bg = parseHexColor(world.themeBgHex, Color(0xFFFFF9EE))
    val unlearned = world.words.filter { progress.words[it.id]?.learned != true }
    val learned = world.words.filter { progress.words[it.id]?.learned == true }
    val sessionWords = (unlearned + learned).take(progress.settings.lessonLengthWords.coerceAtMost(world.words.size))

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(bg)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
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

            Column(horizontalAlignment = Alignment.End) {
                Text(world.englishTitle, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                Text(world.darijaTitle, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
            }
        }

        Button(
            onClick = { onStartLesson(sessionWords) },
            colors = ButtonDefaults.buttonColors(containerColor = BiboOrange),
            shape = RoundedCornerShape(22.dp),
            border = BorderStroke(3.dp, NavyInk),
            modifier = Modifier
                .fillMaxWidth()
                .height(62.dp)
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(28.dp))
            Spacer(Modifier.size(8.dp))
            Text("Start Lesson with Bibo", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(bottom = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(world.words, key = { it.id }) { word ->
                val isLearned = progress.words[word.id]?.learned == true
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color.White,
                    border = BorderStroke(3.dp, if (isLearned) EmeraldGreen else NavyInk),
                    modifier = Modifier.clickable { onTapWord(word) }
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = "Hear word", tint = Color(0xFF0284C7), modifier = Modifier.size(20.dp))
                            if (isLearned) {
                                Icon(Icons.Default.CheckCircle, contentDescription = "Learned", tint = EmeraldGreen, modifier = Modifier.size(20.dp))
                            }
                        }
                        WordArtwork(word = word, size = 76.dp, emojiFontSize = 44.sp)
                        Text(word.english, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                        Text(word.darija, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                    }
                }
            }
        }
    }
}

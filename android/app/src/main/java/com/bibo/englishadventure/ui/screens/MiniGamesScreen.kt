package com.bibo.englishadventure.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.audio.BiboAudioEngine
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.ui.components.BiboSpeechBubble
import com.bibo.englishadventure.ui.components.WordArtwork
import com.bibo.englishadventure.ui.theme.BiboOrange
import com.bibo.englishadventure.ui.theme.CreamBg
import com.bibo.englishadventure.ui.theme.EmeraldGreen
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.PlayTeal

@Composable
fun MiniGamesScreen(
    allWords: List<VocabWord>,
    audio: BiboAudioEngine,
    onWordResult: (String, Boolean) -> Unit,
    onGameComplete: (Int) -> Unit,
    onBack: () -> Unit
) {
    var round by remember { mutableIntStateOf(0) }
    val totalRounds = 5
    var score by remember { mutableIntStateOf(0) }
    var roundSolved by remember { mutableStateOf(false) }

    val roundWords = remember(round) {
        val shuffled = allWords.shuffled()
        shuffled.take(3)
    }
    val target = roundWords.firstOrNull()

    LaunchedEffect(round) {
        roundSolved = false
        if (target != null && round < totalRounds) {
            audio.speakDarijaThenEnglish(target.darijaFindPrompt, target.english)
        }
    }

    if (round >= totalRounds || target == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(CreamBg)
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text("🏆", fontSize = 68.sp)
            Spacer(Modifier.height(12.dp))
            Text("Mini-Game Complete!", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
            Text("+$score Stars", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = BiboOrange)
            Spacer(Modifier.height(24.dp))
            Button(
                onClick = { onGameComplete(score.coerceAtLeast(1)) },
                colors = ButtonDefaults.buttonColors(containerColor = PlayTeal),
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier.fillMaxWidth().height(60.dp)
            ) {
                Text("Collect Stars", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
        return
    }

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
            Text(
                text = "Find Picture · ${round + 1}/$totalRounds",
                fontWeight = FontWeight.ExtraBold,
                color = NavyInk,
                fontSize = 16.sp
            )
        }

        BiboSpeechBubble(
            darijaText = target.darijaFindPrompt,
            englishText = "Where is ${target.english}?",
            modifier = Modifier.clickable {
                audio.speakDarijaThenEnglish(target.darijaFindPrompt, target.english)
            }
        )

        val displayChoices = remember(round) { roundWords.shuffled() }

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            displayChoices.forEach { choice ->
                val isTarget = choice.id == target.id
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = if (roundSolved && isTarget) Color(0xFFD1FAE5) else Color.White,
                    border = BorderStroke(3.dp, if (roundSolved && isTarget) EmeraldGreen else NavyInk),
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .clickable(enabled = !roundSolved) {
                            if (isTarget) {
                                roundSolved = true
                                score += 1
                                onWordResult(target.id, true)
                                audio.playSuccessChime()
                                audio.speakDarijaThenEnglish(target.darijaBravo, target.english)
                            } else {
                                onWordResult(target.id, false)
                                audio.playGentleRetry()
                                audio.speakDarijaThenEnglish(target.darijaRetryPrompt, target.english)
                            }
                        }
                ) {
                    Row(
                        modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            WordArtwork(word = choice, size = 68.dp, emojiFontSize = 40.sp)
                            Text(choice.english, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                        }
                        Icon(Icons.Default.VolumeUp, contentDescription = null, tint = Color(0xFF0284C7))
                    }
                }
            }
        }

        if (roundSolved) {
            Button(
                onClick = { round += 1 },
                colors = ButtonDefaults.buttonColors(containerColor = BiboOrange),
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier.fillMaxWidth().height(60.dp)
            ) {
                Text("Next Round", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}

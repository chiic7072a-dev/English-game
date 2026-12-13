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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.audio.BiboAudioEngine
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.model.WorldCategory
import com.bibo.englishadventure.ui.components.BiboSpeechBubble
import com.bibo.englishadventure.ui.components.WordArtwork
import com.bibo.englishadventure.ui.theme.BiboOrange
import com.bibo.englishadventure.ui.theme.CreamBg
import com.bibo.englishadventure.ui.theme.EmeraldGreen
import com.bibo.englishadventure.ui.theme.NavyInk
import com.bibo.englishadventure.ui.theme.PlayTeal
import com.bibo.englishadventure.ui.theme.StarYellow
import com.bibo.englishadventure.ui.theme.parseHexColor

private enum class LessonStage {
    INTRO,
    LISTEN,
    ASSOCIATION,
    CHALLENGE,
    COMPLETED
}

@Composable
fun LessonScreen(
    world: WorldCategory,
    wordsToLearn: List<VocabWord>,
    allWords: List<VocabWord>,
    audio: BiboAudioEngine,
    onWordResult: (String, Boolean) -> Unit,
    onCompleteLesson: (Int) -> Unit,
    onExit: () -> Unit
) {
    var wordIndex by remember { mutableIntStateOf(0) }
    var stage by remember { mutableStateOf(LessonStage.INTRO) }
    var starsEarned by remember { mutableIntStateOf(0) }
    var feedback by remember { mutableStateOf<String?>(null) }
    var answeredCorrectly by remember { mutableStateOf(false) }

    val activeWord = wordsToLearn.getOrElse(wordIndex) { world.words.first() }
    val bg = parseHexColor(world.themeBgHex, CreamBg)

    val choices = remember(wordIndex, stage) {
        val pool = (world.words + allWords).distinctBy { it.id }.filter { it.id != activeWord.id }
        (listOf(activeWord) + pool.shuffled().take(2)).shuffled()
    }

    LaunchedEffect(wordIndex, stage) {
        feedback = null
        answeredCorrectly = false
        when (stage) {
            LessonStage.INTRO -> audio.speakDarijaThenEnglish(activeWord.darijaIntro, activeWord.english)
            LessonStage.LISTEN -> audio.speakEnglish(activeWord.english)
            LessonStage.ASSOCIATION -> audio.speakDarijaThenEnglish(activeWord.darijaAssoc, activeWord.english)
            LessonStage.CHALLENGE -> audio.speakDarijaThenEnglish(activeWord.darijaFindPrompt, activeWord.english)
            LessonStage.COMPLETED -> audio.playSuccessChime()
        }
    }

    if (stage == LessonStage.COMPLETED) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(CreamBg)
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text("🎉", fontSize = 68.sp)
            Spacer(Modifier.height(12.dp))
            Text("برافو عليك!", fontSize = 32.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
            Text("Lesson Complete!", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = EmeraldGreen)
            Spacer(Modifier.height(16.dp))
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = StarYellow,
                border = BorderStroke(3.dp, NavyInk)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Default.Star, contentDescription = null, tint = NavyInk)
                    Text("+$starsEarned Stars Earned!", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                }
            }
            Spacer(Modifier.height(24.dp))
            Button(
                onClick = { onCompleteLesson(starsEarned.coerceAtLeast(1)) },
                colors = ButtonDefaults.buttonColors(containerColor = BiboOrange),
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp)
            ) {
                Text("Continue", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(bg)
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
                modifier = Modifier.clickable { onExit() }
            ) {
                Box(modifier = Modifier.padding(10.dp)) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Exit", tint = NavyInk)
                }
            }

            LinearProgressIndicator(
                progress = { (wordIndex + 1).toFloat() / wordsToLearn.size.coerceAtLeast(1) },
                modifier = Modifier
                    .weight(1f)
                    .padding(horizontal = 12.dp)
                    .height(12.dp)
                    .clip(RoundedCornerShape(8.dp)),
                color = BiboOrange,
                trackColor = Color.White
            )

            Text(
                text = "${wordIndex + 1}/${wordsToLearn.size}",
                fontWeight = FontWeight.ExtraBold,
                color = NavyInk
            )
        }

        val promptDarija = when (stage) {
            LessonStage.INTRO -> activeWord.darijaIntro
            LessonStage.LISTEN -> "سمع مزيان!"
            LessonStage.ASSOCIATION -> activeWord.darijaAssoc
            LessonStage.CHALLENGE -> activeWord.darijaFindPrompt
            LessonStage.COMPLETED -> ""
        }

        BiboSpeechBubble(
            darijaText = promptDarija,
            englishText = if (stage == LessonStage.CHALLENGE) "Tap: ${activeWord.english}" else activeWord.english,
            modifier = Modifier.clickable {
                audio.speakDarijaThenEnglish(promptDarija, activeWord.english)
            }
        )

        if (stage != LessonStage.CHALLENGE) {
            Surface(
                shape = RoundedCornerShape(28.dp),
                color = Color.White,
                border = BorderStroke(4.dp, NavyInk),
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clickable { audio.speakEnglish(activeWord.english) }
            ) {
                Column(
                    modifier = Modifier.fillMaxSize().padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    WordArtwork(word = activeWord, size = 140.dp, emojiFontSize = 84.sp)
                    Spacer(Modifier.height(18.dp))
                    Text(
                        text = activeWord.english.uppercase(),
                        fontSize = 34.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NavyInk
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "${activeWord.darija} (${activeWord.darijaTranslit})",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF475569)
                    )
                    Spacer(Modifier.height(14.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(Icons.Default.VolumeUp, contentDescription = null, tint = BiboOrange)
                        Text("Tap to hear", fontWeight = FontWeight.Bold, color = BiboOrange)
                    }
                }
            }

            Button(
                onClick = {
                    stage = when (stage) {
                        LessonStage.INTRO -> LessonStage.LISTEN
                        LessonStage.LISTEN -> LessonStage.ASSOCIATION
                        LessonStage.ASSOCIATION -> LessonStage.CHALLENGE
                        else -> LessonStage.CHALLENGE
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = PlayTeal),
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(3.dp, NavyInk),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(62.dp)
            ) {
                Text("Next", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                Spacer(Modifier.size(8.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null)
            }
        } else {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                choices.forEach { choice ->
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = if (answeredCorrectly && choice.id == activeWord.id) Color(0xFFD1FAE5) else Color.White,
                        border = BorderStroke(
                            3.dp,
                            if (answeredCorrectly && choice.id == activeWord.id) EmeraldGreen else NavyInk
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f)
                            .clickable(enabled = !answeredCorrectly) {
                                if (choice.id == activeWord.id) {
                                    answeredCorrectly = true
                                    starsEarned += 1
                                    onWordResult(activeWord.id, true)
                                    audio.playSuccessChime()
                                    audio.speakDarijaThenEnglish(activeWord.darijaBravo, activeWord.english)
                                    feedback = activeWord.darijaBravo
                                } else {
                                    onWordResult(activeWord.id, false)
                                    audio.playGentleRetry()
                                    audio.speakDarijaThenEnglish(activeWord.darijaRetryPrompt, activeWord.english)
                                    feedback = activeWord.darijaRetryPrompt
                                }
                            }
                    ) {
                        Row(
                            modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            WordArtwork(word = choice, size = 68.dp, emojiFontSize = 40.sp)
                            Text(
                                text = choice.english,
                                fontSize = 24.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = NavyInk
                            )
                        }
                    }
                }
            }

            if (feedback != null) {
                Text(
                    text = feedback!!,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = if (answeredCorrectly) EmeraldGreen else BiboOrange
                )
            }

            if (answeredCorrectly) {
                Button(
                    onClick = {
                        if (wordIndex + 1 < wordsToLearn.size) {
                            wordIndex += 1
                            stage = LessonStage.INTRO
                        } else {
                            stage = LessonStage.COMPLETED
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = BiboOrange),
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(3.dp, NavyInk),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(60.dp)
                ) {
                    Text(
                        text = if (wordIndex + 1 < wordsToLearn.size) "Next Word" else "Finish!",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
    }
}

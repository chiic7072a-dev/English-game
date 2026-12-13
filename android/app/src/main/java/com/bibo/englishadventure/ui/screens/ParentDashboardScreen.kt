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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bibo.englishadventure.model.AppSettings
import com.bibo.englishadventure.model.ChildProgressState
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.ui.theme.NavyInk

@Composable
fun ParentDashboardScreen(
    allWords: List<VocabWord>,
    progress: ChildProgressState,
    onUpdateSettings: (AppSettings) -> Unit,
    onResetProgress: () -> Unit,
    onBack: () -> Unit
) {
    var unlocked by remember { mutableStateOf(false) }
    var gateError by remember { mutableStateOf(false) }
    val mathPair = remember {
        val a = (4..8).random()
        val b = (3..7).random()
        val ans = a + b
        val options = listOf(ans, ans + 2, ans - 1, ans + 4).shuffled()
        Triple("$a + $b = ?", ans, options)
    }

    if (!unlocked) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF8FAFC))
                .padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(2.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Start
                    ) {
                        Text(
                            text = "← Back",
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF475569),
                            modifier = Modifier.clickable { onBack() }
                        )
                    }
                    Text("Parent Area", fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                    Text("Solve to unlock settings:", fontSize = 14.sp, color = Color(0xFF64748B))
                    Text(mathPair.first, fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
                    if (gateError) {
                        Text("Try another answer", color = Color(0xFFB45309), fontWeight = FontWeight.Bold)
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        mathPair.third.forEach { opt ->
                            Button(
                                onClick = {
                                    if (opt == mathPair.second) {
                                        gateError = false
                                        unlocked = true
                                    } else {
                                        gateError = true
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = NavyInk),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f).height(52.dp)
                            ) {
                                Text("$opt", fontWeight = FontWeight.Bold, fontSize = 18.sp)
                            }
                        }
                    }
                }
            }
        }
        return
    }

    val learnedCount = allWords.count { progress.words[it.id]?.learned == true }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC)),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                    modifier = Modifier.clickable { onBack() }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = NavyInk)
                        Text("Child Mode", fontWeight = FontWeight.Bold, color = NavyInk)
                    }
                }
                Text("Parent Dashboard", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyInk)
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Learning Summary", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyInk)
                    Text("Learned Words: $learnedCount / ${allWords.size}", fontWeight = FontWeight.SemiBold)
                    Text("Stars Collected: ${progress.stars}", fontWeight = FontWeight.SemiBold)
                    Text("Mini-Games Played: ${progress.miniGamesPlayed}", fontWeight = FontWeight.SemiBold)
                }
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Audio & Lesson Settings", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyInk)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Sound Effects", fontWeight = FontWeight.Medium)
                        Switch(
                            checked = progress.settings.soundEnabled,
                            onCheckedChange = {
                                onUpdateSettings(progress.settings.copy(soundEnabled = it))
                            }
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Bibo Voice Narration", fontWeight = FontWeight.Medium)
                        Switch(
                            checked = progress.settings.voiceEnabled,
                            onCheckedChange = {
                                onUpdateSettings(progress.settings.copy(voiceEnabled = it))
                            }
                        )
                    }

                    Text("Words per Lesson", fontWeight = FontWeight.Medium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(3, 4, 5).forEach { len ->
                            Button(
                                onClick = {
                                    onUpdateSettings(progress.settings.copy(lessonLengthWords = len))
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (progress.settings.lessonLengthWords == len) NavyInk else Color(0xFFE2E8F0),
                                    contentColor = if (progress.settings.lessonLengthWords == len) Color.White else NavyInk
                                ),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("$len words")
                            }
                        }
                    }

                    Spacer(Modifier.height(4.dp))
                    Button(
                        onClick = onResetProgress,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE11D48)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Reset Child Progress", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

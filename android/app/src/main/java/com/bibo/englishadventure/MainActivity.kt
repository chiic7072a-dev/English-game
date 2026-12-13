package com.bibo.englishadventure

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.bibo.englishadventure.audio.BiboAudioEngine
import com.bibo.englishadventure.data.LessonsRepository
import com.bibo.englishadventure.data.ProgressStorage
import com.bibo.englishadventure.model.AppScreen
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.model.WordProgress
import com.bibo.englishadventure.ui.screens.HomeScreen
import com.bibo.englishadventure.ui.screens.LessonScreen
import com.bibo.englishadventure.ui.screens.MiniGamesScreen
import com.bibo.englishadventure.ui.screens.ParentDashboardScreen
import com.bibo.englishadventure.ui.screens.RewardsScreen
import com.bibo.englishadventure.ui.screens.WorldDetailScreen
import com.bibo.englishadventure.ui.theme.BiboAdventureTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            BiboAdventureTheme {
                val context = this
                val worlds = remember { LessonsRepository.getWorlds(context) }
                val stickers = remember { LessonsRepository.getStickers(context) }
                val allWords = remember { LessonsRepository.getAllWords(context) }
                val audio = remember { BiboAudioEngine(context) }

                var progress by remember { mutableStateOf(ProgressStorage.load(context)) }
                var screen by remember { mutableStateOf(AppScreen.HOME) }
                var selectedWorld by remember { mutableStateOf(worlds.first()) }
                var lessonWords by remember { mutableStateOf<List<VocabWord>>(emptyList()) }

                LaunchedEffect(progress) {
                    audio.soundEnabled = progress.settings.soundEnabled
                    audio.voiceEnabled = progress.settings.voiceEnabled
                    ProgressStorage.save(context, progress)
                }

                DisposableEffect(Unit) {
                    onDispose { audio.release() }
                }

                fun recordWordResult(wordId: String, correct: Boolean) {
                    val existing = progress.words[wordId] ?: WordProgress()
                    val updatedMap = progress.words.toMutableMap()
                    updatedMap[wordId] = WordProgress(
                        learned = existing.learned || correct,
                        attempts = existing.attempts + 1,
                        correctCount = existing.correctCount + if (correct) 1 else 0,
                        mistakeCount = existing.mistakeCount + if (correct) 0 else 1
                    )
                    progress = progress.copy(words = updatedMap)
                }

                fun addStars(starsToAdd: Int) {
                    val nextStars = progress.stars + starsToAdd
                    val nextStickers = ProgressStorage.evaluateUnlockedStickers(
                        nextStars,
                        stickers,
                        progress.unlockedStickers
                    )
                    val completed = worlds.filter { w ->
                        w.words.all { progress.words[it.id]?.learned == true }
                    }.map { it.id }

                    progress = progress.copy(
                        stars = nextStars,
                        unlockedStickers = nextStickers,
                        completedWorlds = completed
                    )
                }

                when (screen) {
                    AppScreen.HOME -> HomeScreen(
                        worlds = worlds,
                        progress = progress,
                        onQuickPlay = {
                            val nextWorld = worlds.firstOrNull { w ->
                                w.words.any { progress.words[it.id]?.learned != true }
                            } ?: worlds.first()
                            val unlearned = nextWorld.words.filter { progress.words[it.id]?.learned != true }
                            val learned = nextWorld.words.filter { progress.words[it.id]?.learned == true }
                            selectedWorld = nextWorld
                            lessonWords = (unlearned + learned).take(
                                progress.settings.lessonLengthWords.coerceAtMost(nextWorld.words.size)
                            )
                            screen = AppScreen.LESSON
                        },
                        onSelectWorld = { world ->
                            selectedWorld = world
                            screen = AppScreen.WORLD
                        },
                        onOpenMiniGames = { screen = AppScreen.MINIGAMES },
                        onOpenRewards = { screen = AppScreen.REWARDS },
                        onOpenParent = { screen = AppScreen.PARENT },
                        onToggleSound = {
                            val next = !progress.settings.soundEnabled
                            progress = progress.copy(
                                settings = progress.settings.copy(
                                    soundEnabled = next,
                                    voiceEnabled = next
                                )
                            )
                        },
                        onSpeakWelcome = {
                            audio.speakDarijaThenEnglish(
                                "أهلاً! أنا بيبو! يالله نتعلمو الإنجليزية!",
                                "Welcome! Let's learn English!"
                            )
                        }
                    )

                    AppScreen.WORLD -> WorldDetailScreen(
                        world = selectedWorld,
                        progress = progress,
                        onStartLesson = { words ->
                            lessonWords = words
                            screen = AppScreen.LESSON
                        },
                        onTapWord = { word ->
                            audio.speakDarijaThenEnglish(word.darijaAssoc, word.english)
                        },
                        onBack = { screen = AppScreen.HOME }
                    )

                    AppScreen.LESSON -> LessonScreen(
                        world = selectedWorld,
                        wordsToLearn = lessonWords.ifEmpty { selectedWorld.words.take(4) },
                        allWords = allWords,
                        audio = audio,
                        onWordResult = ::recordWordResult,
                        onCompleteLesson = { starsEarned ->
                            addStars(starsEarned)
                            screen = AppScreen.WORLD
                        },
                        onExit = {
                            audio.stopSpeaking()
                            screen = AppScreen.WORLD
                        }
                    )

                    AppScreen.MINIGAMES -> MiniGamesScreen(
                        allWords = allWords,
                        audio = audio,
                        onWordResult = ::recordWordResult,
                        onGameComplete = { starsEarned ->
                            progress = progress.copy(miniGamesPlayed = progress.miniGamesPlayed + 1)
                            addStars(starsEarned)
                            screen = AppScreen.HOME
                        },
                        onBack = {
                            audio.stopSpeaking()
                            screen = AppScreen.HOME
                        }
                    )

                    AppScreen.REWARDS -> RewardsScreen(
                        stickers = stickers,
                        progress = progress,
                        onBack = { screen = AppScreen.HOME }
                    )

                    AppScreen.PARENT -> ParentDashboardScreen(
                        allWords = allWords,
                        progress = progress,
                        onUpdateSettings = { newSettings ->
                            progress = progress.copy(settings = newSettings)
                        },
                        onResetProgress = {
                            progress = ProgressStorage.reset(context)
                        },
                        onBack = { screen = AppScreen.HOME }
                    )
                }
            }
        }
    }
}

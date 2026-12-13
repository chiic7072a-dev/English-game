package com.bibo.englishadventure.model

data class VocabWord(
    val id: String,
    val worldId: String,
    val english: String,
    val darija: String,
    val darijaTranslit: String,
    val darijaIntro: String,
    val darijaAssoc: String,
    val darijaFindPrompt: String,
    val darijaRetryPrompt: String,
    val darijaBravo: String,
    val colorHex: String? = null
)

data class WorldCategory(
    val id: String,
    val englishTitle: String,
    val darijaTitle: String,
    val themeBgHex: String,
    val themeBorderHex: String,
    val themeAccentHex: String,
    val words: List<VocabWord>
)

data class StickerReward(
    val id: String,
    val titleEn: String,
    val titleDarija: String,
    val iconKey: String,
    val requiredStars: Int
)

data class WordProgress(
    val learned: Boolean = false,
    val attempts: Int = 0,
    val correctCount: Int = 0,
    val mistakeCount: Int = 0
)

data class AppSettings(
    val soundEnabled: Boolean = true,
    val voiceEnabled: Boolean = true,
    val lessonLengthWords: Int = 4
)

data class ChildProgressState(
    val stars: Int = 0,
    val unlockedStickers: List<String> = emptyList(),
    val completedWorlds: List<String> = emptyList(),
    val miniGamesPlayed: Int = 0,
    val words: Map<String, WordProgress> = emptyMap(),
    val settings: AppSettings = AppSettings()
)

enum class AppScreen {
    HOME,
    WORLD,
    LESSON,
    MINIGAMES,
    REWARDS,
    PARENT
}

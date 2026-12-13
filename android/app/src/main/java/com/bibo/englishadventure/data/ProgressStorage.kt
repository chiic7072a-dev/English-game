package com.bibo.englishadventure.data

import android.content.Context
import com.bibo.englishadventure.model.AppSettings
import com.bibo.englishadventure.model.ChildProgressState
import com.bibo.englishadventure.model.StickerReward
import com.bibo.englishadventure.model.WordProgress
import org.json.JSONArray
import org.json.JSONObject

object ProgressStorage {
    private const val PREFS_NAME = "bibo_english_adventure_prefs"
    private const val KEY_STATE = "progress_json_v1"

    fun load(context: Context): ChildProgressState {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_STATE, null) ?: return ChildProgressState()
        return try {
            val obj = JSONObject(raw)
            val settingsObj = obj.optJSONObject("settings")
            val settings = AppSettings(
                soundEnabled = settingsObj?.optBoolean("soundEnabled", true) ?: true,
                voiceEnabled = settingsObj?.optBoolean("voiceEnabled", true) ?: true,
                lessonLengthWords = settingsObj?.optInt("lessonLengthWords", 4) ?: 4
            )
            val wordsMap = mutableMapOf<String, WordProgress>()
            val wordsObj = obj.optJSONObject("words")
            if (wordsObj != null) {
                val keys = wordsObj.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val w = wordsObj.getJSONObject(key)
                    wordsMap[key] = WordProgress(
                        learned = w.optBoolean("learned", false),
                        attempts = w.optInt("attempts", 0),
                        correctCount = w.optInt("correctCount", 0),
                        mistakeCount = w.optInt("mistakeCount", 0)
                    )
                }
            }
            val stickers = mutableListOf<String>()
            val stickersArr = obj.optJSONArray("unlockedStickers")
            if (stickersArr != null) {
                for (i in 0 until stickersArr.length()) {
                    stickers.add(stickersArr.getString(i))
                }
            }
            val worlds = mutableListOf<String>()
            val worldsArr = obj.optJSONArray("completedWorlds")
            if (worldsArr != null) {
                for (i in 0 until worldsArr.length()) {
                    worlds.add(worldsArr.getString(i))
                }
            }
            ChildProgressState(
                stars = obj.optInt("stars", 0),
                unlockedStickers = stickers,
                completedWorlds = worlds,
                miniGamesPlayed = obj.optInt("miniGamesPlayed", 0),
                words = wordsMap,
                settings = settings
            )
        } catch (_: Exception) {
            ChildProgressState()
        }
    }

    fun save(context: Context, state: ChildProgressState) {
        val obj = JSONObject().apply {
            put("stars", state.stars)
            put("miniGamesPlayed", state.miniGamesPlayed)
            put("unlockedStickers", JSONArray(state.unlockedStickers))
            put("completedWorlds", JSONArray(state.completedWorlds))
            put(
                "settings",
                JSONObject().apply {
                    put("soundEnabled", state.settings.soundEnabled)
                    put("voiceEnabled", state.settings.voiceEnabled)
                    put("lessonLengthWords", state.settings.lessonLengthWords)
                }
            )
            val wordsObj = JSONObject()
            state.words.forEach { (id, wp) ->
                wordsObj.put(
                    id,
                    JSONObject().apply {
                        put("learned", wp.learned)
                        put("attempts", wp.attempts)
                        put("correctCount", wp.correctCount)
                        put("mistakeCount", wp.mistakeCount)
                    }
                )
            }
            put("words", wordsObj)
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_STATE, obj.toString())
            .apply()
    }

    fun reset(context: Context): ChildProgressState {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(KEY_STATE)
            .apply()
        return ChildProgressState()
    }

    fun evaluateUnlockedStickers(stars: Int, stickers: List<StickerReward>, existing: List<String>): List<String> {
        val set = existing.toMutableSet()
        stickers.filter { stars >= it.requiredStars }.forEach { set.add(it.id) }
        return set.toList()
    }
}

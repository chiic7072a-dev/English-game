package com.bibo.englishadventure.data

import android.content.Context
import com.bibo.englishadventure.model.StickerReward
import com.bibo.englishadventure.model.VocabWord
import com.bibo.englishadventure.model.WorldCategory
import org.json.JSONObject

object LessonsRepository {
    private var cachedWorlds: List<WorldCategory>? = null
    private var cachedStickers: List<StickerReward>? = null

    fun getWorlds(context: Context): List<WorldCategory> {
        cachedWorlds?.let { return it }
        val json = loadJson(context)
        val worldsArr = json.getJSONArray("worlds")
        val list = buildList {
            for (i in 0 until worldsArr.length()) {
                val wObj = worldsArr.getJSONObject(i)
                val worldId = wObj.getString("id")
                val wordsArr = wObj.getJSONArray("words")
                val words = buildList {
                    for (j in 0 until wordsArr.length()) {
                        val wd = wordsArr.getJSONObject(j)
                        add(
                            VocabWord(
                                id = wd.getString("id"),
                                worldId = wd.optString("worldId", worldId),
                                english = wd.getString("english"),
                                darija = wd.getString("darija"),
                                darijaTranslit = wd.getString("darijaTranslit"),
                                darijaIntro = wd.getString("darijaIntro"),
                                darijaAssoc = wd.getString("darijaAssoc"),
                                darijaFindPrompt = wd.getString("darijaFindPrompt"),
                                darijaRetryPrompt = wd.getString("darijaRetryPrompt"),
                                darijaBravo = wd.getString("darijaBravo"),
                                colorHex = if (wd.has("colorHex")) wd.getString("colorHex") else null
                            )
                        )
                    }
                }
                add(
                    WorldCategory(
                        id = worldId,
                        englishTitle = wObj.getString("englishTitle"),
                        darijaTitle = wObj.getString("darijaTitle"),
                        themeBgHex = wObj.getString("themeBg"),
                        themeBorderHex = wObj.getString("themeBorder"),
                        themeAccentHex = wObj.getString("themeAccent"),
                        words = words
                    )
                )
            }
        }
        cachedWorlds = list
        return list
    }

    fun getStickers(context: Context): List<StickerReward> {
        cachedStickers?.let { return it }
        val json = loadJson(context)
        val arr = json.getJSONArray("stickers")
        val list = buildList {
            for (i in 0 until arr.length()) {
                val s = arr.getJSONObject(i)
                add(
                    StickerReward(
                        id = s.getString("id"),
                        titleEn = s.getString("titleEn"),
                        titleDarija = s.getString("titleDarija"),
                        iconKey = s.getString("iconKey"),
                        requiredStars = s.getInt("requiredStars")
                    )
                )
            }
        }
        cachedStickers = list
        return list
    }

    fun getAllWords(context: Context): List<VocabWord> =
        getWorlds(context).flatMap { it.words }

    private fun loadJson(context: Context): JSONObject {
        val text = context.assets.open("lessons.json").bufferedReader().use { it.readText() }
        return JSONObject(text)
    }
}

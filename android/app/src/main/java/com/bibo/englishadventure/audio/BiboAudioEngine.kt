package com.bibo.englishadventure.audio

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Bundle
import android.speech.tts.TextToSpeech
import java.util.Locale

class BiboAudioEngine(context: Context) {
    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var toneGenerator: ToneGenerator? = null

    var soundEnabled: Boolean = true
    var voiceEnabled: Boolean = true

    init {
        tts = TextToSpeech(context.applicationContext) { status ->
            ttsReady = status == TextToSpeech.SUCCESS
        }
        try {
            toneGenerator = ToneGenerator(AudioManager.STREAM_MUSIC, 65)
        } catch (_: Exception) {
            toneGenerator = null
        }
    }

    fun speakEnglish(text: String, queueMode: Int = TextToSpeech.QUEUE_FLUSH) {
        if (!voiceEnabled || !ttsReady) return
        val engine = tts ?: return
        engine.language = Locale.US
        engine.setSpeechRate(0.9f)
        engine.setPitch(1.08f)
        engine.speak(text, queueMode, Bundle(), "en_${System.currentTimeMillis()}")
    }

    fun speakDarija(text: String, queueMode: Int = TextToSpeech.QUEUE_FLUSH) {
        if (!voiceEnabled || !ttsReady) return
        val engine = tts ?: return
        val moroccan = Locale("ar", "MA")
        val res = engine.setLanguage(moroccan)
        if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
            engine.setLanguage(Locale("ar"))
        }
        engine.setSpeechRate(0.95f)
        engine.setPitch(1.05f)
        engine.speak(text, queueMode, Bundle(), "ar_${System.currentTimeMillis()}")
    }

    fun speakDarijaThenEnglish(darijaText: String, englishText: String) {
        if (!voiceEnabled || !ttsReady) return
        speakDarija(darijaText, TextToSpeech.QUEUE_FLUSH)
        speakEnglish(englishText, TextToSpeech.QUEUE_ADD)
    }

    fun playSuccessChime() {
        if (!soundEnabled) return
        try {
            toneGenerator?.startTone(ToneGenerator.TONE_PROP_ACK, 180)
        } catch (_: Exception) {
        }
    }

    fun playGentleRetry() {
        if (!soundEnabled) return
        try {
            toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP, 120)
        } catch (_: Exception) {
        }
    }

    fun stopSpeaking() {
        tts?.stop()
    }

    fun release() {
        tts?.stop()
        tts?.shutdown()
        toneGenerator?.release()
    }
}

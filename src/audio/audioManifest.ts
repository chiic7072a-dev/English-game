export const MASCOT_AUDIO_ASSETS = {
  homeWelcome: '/audio/mascot/home_welcome.mp3',
  startGame: '/audio/mascot/start_game.mp3',
  inEnglishPrefix: '/audio/mascot/in_english_prefix.mp3',
  listenCarefully: '/audio/mascot/listen_carefully.mp3',
  yourTurn: '/audio/mascot/your_turn.mp3',
  lookAtPictures: '/audio/mascot/look_at_pictures.mp3',
  correctBravo: '/audio/mascot/correct_bravo.mp3',
  wrongTryAgain: '/audio/mascot/wrong_try_again.mp3',
  wordComplete: '/audio/mascot/word_complete.mp3',
  worldComplete: '/audio/mascot/world_complete.mp3',
  questionIdentify: '/audio/mascot/question_identify.mp3',
  questionFind: '/audio/mascot/question_find.mp3',
  questionListenSelect: '/audio/mascot/question_listen_select.mp3',
  questionRepeat: '/audio/mascot/question_repeat.mp3',
  questionWhatsItsName: '/audio/mascot/question_whats_its_name.mp3',
} as const;

export const SYSTEM_AUDIO_ASSETS = {
  biboWelcome: '/audio/mascot/home_welcome.mp3',
  biboBravo: '/audio/mascot/correct_bravo.mp3',
  biboRetry: '/audio/mascot/wrong_try_again.mp3',
  biboWorldComplete: '/audio/mascot/world_complete.mp3',
  gameFindPrompt: '/audio/darija/game_find_picture.mp3',
  gameListenPrompt: '/audio/darija/game_listen_learn.mp3',
  gameMatchPrompt: '/audio/darija/game_matching.mp3',
  gameWhatIsThisPrompt: '/audio/darija/game_what_is_this.mp3',
  gameColorWorldPrompt: '/audio/darija/game_color_world.mp3',
} as const;

export const MUSIC_AUDIO_ASSETS = {
  backgroundTheme: '/audio/music/background_theme.mp3',
} as const;

export const EFFECT_AUDIO_ASSETS = {
  openGame: '/audio/effects/open_game.mp3',
  biboWelcome: '/audio/effects/bibo_welcome.mp3',
  selectWorld: '/audio/effects/select_world.mp3',
  tapObject: '/audio/effects/tap_object.mp3',
  newWord: '/audio/effects/new_word.mp3',
  correct: '/audio/effects/correct.mp3',
  wrong: '/audio/effects/wrong.mp3',
  completeChallenge: '/audio/effects/complete_challenge.mp3',
  unlockSticker: '/audio/effects/unlock_sticker.mp3',
  collectStar: '/audio/effects/collect_star.mp3',
  nextLesson: '/audio/effects/next_lesson.mp3',
} as const;

export const DARIJA_SYSTEM_TEXT = {
  biboWelcome: 'سلام! واش واجد نلعبو ونتعلمو الإنجليزية؟',
  startGame: 'يلاه! اليوم غادي نتعلمو كلمات جداد!',
  lookAtPictures: 'يلاه يا بطل! شوف هاد الصور!',
  listenCarefully: 'سمع مزيان...',
  repeatAfterMe: 'سمع مزيان وعاود معايا!',
  questionIdentify: 'هاد الشي شنو سميتو؟',
  questionWhatsItsName: 'شكون يعرف هادي بالإنجليزية شنو سميتها؟',
  biboBravo: 'برافو عليك! جواب صحيح!',
  biboRetry: 'أوووه، قربتي! جرب مرة أخرى!',
  wordComplete: 'واااو! تعلمنا كلمة جديدة!',
  biboWorldComplete: 'ممتاز! كملتي هاد العالم بنجاح!',
  gameFindPrompt: 'سمع الكلمة وورك على الصورة الصحيحة!',
  gameListenPrompt: 'ورك على الصورة باش تسمع الكلمة!',
  gameMatchPrompt: 'جمع جوج تصاور بحال بحال!',
  gameWhatIsThisPrompt: 'هاد الشي شنو سميتو؟ سمع واختار الكلمة الصحيحة!',
  gameColorWorldPrompt: 'اختار اللون اللي طلب منك بيبو!',
} as const;

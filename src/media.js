"use strict";

const { keyboard, Key } = require("@nut-tree-fork/nut-js");

keyboard.config.autoDelayMs = 0;

// Teclas de mídia padrão do teclado (funcionam com a maioria dos players do Windows).
const MEDIA_KEYS = {
  playpause: Key.AudioPlay,
  play: Key.AudioPlay,
  pause: Key.AudioPause,
  next: Key.AudioNext,
  prev: Key.AudioPrev,
  previous: Key.AudioPrev,
  stop: Key.AudioStop,
  mute: Key.AudioMute,
};

/** Dispara uma ação de mídia (playpause, next, prev, stop, mute). */
async function media(action) {
  const key = MEDIA_KEYS[String(action).toLowerCase()];
  if (key === undefined) {
    throw new Error(`Ação de mídia desconhecida: ${action}`);
  }
  await keyboard.pressKey(key);
  await keyboard.releaseKey(key);
}

module.exports = { media };

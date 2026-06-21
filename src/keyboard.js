"use strict";

const { keyboard, Key } = require("@nut-tree-fork/nut-js");

keyboard.config.autoDelayMs = 0;

// Mapa de teclas especiais aceitas pelo protocolo.
const SPECIAL_KEYS = {
  enter: Key.Enter,
  backspace: Key.Backspace,
  tab: Key.Tab,
  escape: Key.Escape,
  space: Key.Space,
  up: Key.Up,
  down: Key.Down,
  left: Key.Left,
  right: Key.Right,
  delete: Key.Delete,
  home: Key.Home,
  end: Key.End,
};

/** Digita um texto literal na janela em foco. */
async function typeText(text) {
  if (typeof text === "string" && text.length > 0) {
    await keyboard.type(text);
  }
}

/** Pressiona uma tecla especial (enter, backspace, setas, etc.). */
async function pressKey(name) {
  const key = SPECIAL_KEYS[String(name).toLowerCase()];
  if (key !== undefined) {
    await keyboard.pressKey(key);
    await keyboard.releaseKey(key);
  }
}

module.exports = { typeText, pressKey };

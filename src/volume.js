"use strict";

const loudness = require("loudness");

/** Lê o volume atual (0-100) e o estado de mudo. */
async function getState() {
  const [volume, muted] = await Promise.all([
    loudness.getVolume(),
    loudness.getMuted(),
  ]);
  return { volume, muted };
}

/** Define o volume para um valor absoluto (0-100). */
async function setVolume(value) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  await loudness.setVolume(v);
  return v;
}

/** Ajusta o volume de forma relativa (ex.: +10 ou -10). */
async function adjustVolume(delta) {
  const current = await loudness.getVolume();
  return setVolume(current + delta);
}

/** Alterna mudo, ou força um estado se `state` (boolean) for passado. */
async function toggleMute(state) {
  const target = typeof state === "boolean" ? state : !(await loudness.getMuted());
  await loudness.setMuted(target);
  return target;
}

module.exports = { getState, setVolume, adjustVolume, toggleMute };

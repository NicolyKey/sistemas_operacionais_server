"use strict";

const { exec } = require("child_process");

/**
 * Atalhos amigáveis -> comando real no Windows.
 * O celular pode mandar "navegador", "bloco de notas", etc., ou um caminho/exe direto.
 */
const ALIASES = {
  navegador: "start chrome",
  chrome: "start chrome",
  edge: "start msedge",
  firefox: "start firefox",
  "bloco de notas": "start notepad",
  notepad: "start notepad",
  calculadora: "start calc",
  calc: "start calc",
  explorador: "start explorer",
  explorer: "start explorer",
  configuracoes: "start ms-settings:",
  spotify: "start spotify:",
  cmd: "start cmd",
  paint: "start mspaint",
};

// Bloqueia caracteres usados para encadear/escapar comandos no shell.
const UNSAFE = /[&|;`$<>^"'\\\n\r]/;

/**
 * Abre um aplicativo no Windows.
 * @param {string} name  alias conhecido OU nome de executável (ex.: "notepad", "code")
 */
function openApp(name) {
  return new Promise((resolve, reject) => {
    if (!name || typeof name !== "string") {
      return reject(new Error("Nome do app inválido"));
    }

    const key = name.trim().toLowerCase();
    let command = ALIASES[key];

    if (!command) {
      // Não é um alias: tratamos como nome de executável e validamos para
      // evitar injeção de comando. `start "" <exe>` abre via shell do Windows.
      if (UNSAFE.test(name)) {
        return reject(new Error("Nome de app contém caracteres não permitidos"));
      }
      command = `start "" "${name.trim()}"`;
    }

    exec(command, { shell: "cmd.exe", windowsHide: true }, (err) => {
      if (err) reject(err);
      else resolve(command);
    });
  });
}

module.exports = { openApp, ALIASES };

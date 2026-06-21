"use strict";

const mouse = require("./mouse");
const keyboard = require("./keyboard");
const volume = require("./volume");
const apps = require("./apps");
const mediaCtl = require("./media");
const system = require("./system");

/**
 * Despacha um comando recebido do celular.
 * @param {object} msg  objeto JSON com { type, ...args }
 * @returns {Promise<object>} resposta a ser enviada de volta (pode ser undefined)
 */
async function handleCommand(msg) {
  switch (msg.type) {
    // ---- Mouse ----
    case "mouse_move":
      await mouse.moveRelative(msg.dx || 0, msg.dy || 0, msg.sensitivity || 1.6);
      return; // movimento é alta-frequência; não respondemos para não congestionar

    case "mouse_move_to":
      await mouse.moveTo(msg.x, msg.y);
      return;

    case "mouse_click":
      await mouse.click(msg.button || "left");
      return { type: "ack", of: "mouse_click" };

    case "mouse_double_click":
      await mouse.doubleClick();
      return { type: "ack", of: "mouse_double_click" };

    case "mouse_scroll":
      await mouse.scroll(msg.dy || 0, msg.dx || 0);
      return;

    // ---- Teclado ----
    case "type_text":
      await keyboard.typeText(msg.text || "");
      return { type: "ack", of: "type_text" };

    case "press_key":
      await keyboard.pressKey(msg.key);
      return { type: "ack", of: "press_key" };

    // ---- Volume ----
    case "volume_get": {
      const state = await volume.getState();
      return { type: "volume_state", ...state };
    }
    case "volume_set": {
      const v = await volume.setVolume(msg.value);
      return { type: "volume_state", volume: v, muted: false };
    }
    case "volume_adjust": {
      const v = await volume.adjustVolume(msg.delta || 0);
      return { type: "volume_state", volume: v };
    }
    case "volume_mute": {
      const muted = await volume.toggleMute(msg.state);
      return { type: "volume_state", muted };
    }

    // ---- Mídia ----
    case "media": {
      await mediaCtl.media(msg.action);
      return { type: "ack", of: "media", action: msg.action };
    }

    // ---- Apps ----
    case "open_app": {
      const command = await apps.openApp(msg.name);
      return { type: "ack", of: "open_app", command };
    }

    // ---- Sistema / energia ----
    case "system_get": {
      const stats = await system.getStats();
      return { type: "system_stats", ...stats };
    }
    case "power": {
      // Responde antes de executar — comandos como shutdown derrubam a conexão.
      system.power(msg.action).catch((e) => console.error("Erro power:", e.message));
      return { type: "ack", of: "power", action: msg.action };
    }
    case "brightness_get": {
      try {
        const value = await system.getBrightness();
        return { type: "brightness_state", value, supported: true };
      } catch {
        return { type: "brightness_state", supported: false };
      }
    }
    case "brightness_set": {
      const value = await system.setBrightness(msg.value);
      return { type: "brightness_state", value, supported: true };
    }

    case "ping":
      return { type: "pong", t: msg.t };

    default:
      return { type: "error", message: `Comando desconhecido: ${msg.type}` };
  }
}

module.exports = { handleCommand };

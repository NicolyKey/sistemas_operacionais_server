"use strict";

const { exec } = require("child_process");
const si = require("systeminformation");

// Comandos de energia do Windows (lista branca — só estes são aceitos).
const POWER = {
  lock: "rundll32.exe user32.dll,LockWorkStation",
  sleep: "rundll32.exe powrprof.dll,SetSuspendState 0,1,0",
  shutdown: "shutdown /s /t 0",
  restart: "shutdown /r /t 0",
  logoff: "shutdown /l",
};

/** Executa uma ação de energia. action: lock|sleep|shutdown|restart|logoff */
function power(action) {
  return new Promise((resolve, reject) => {
    const cmd = POWER[String(action).toLowerCase()];
    if (!cmd) return reject(new Error(`Ação de energia inválida: ${action}`));
    exec(cmd, { shell: "cmd.exe", windowsHide: true }, (err) => {
      if (err) reject(err);
      else resolve(action);
    });
  });
}

/** Roda um comando PowerShell e devolve a saída (texto). */
function powershell(command) {
  return new Promise((resolve, reject) => {
    exec(
      `powershell -NoProfile -Command "${command}"`,
      { windowsHide: true, timeout: 5000 },
      (err, stdout) => {
        if (err) reject(err);
        else resolve(String(stdout).trim());
      }
    );
  });
}

/** Lê o brilho atual da tela (0-100). Só funciona em monitores compatíveis (notebooks). */
async function getBrightness() {
  const out = await powershell(
    "(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightness).CurrentBrightness"
  );
  const value = parseInt(String(out).split(/\r?\n/)[0], 10);
  if (Number.isNaN(value)) throw new Error("Brilho não suportado neste monitor");
  return value;
}

/** Define o brilho da tela (0-100). */
async function setBrightness(value) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  await powershell(
    `(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1,${v})`
  );
  return v;
}

/** Coleta estatísticas do sistema: CPU, memória e bateria. */
async function getStats() {
  const [load, mem, battery] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.battery(),
  ]);

  const totalGB = mem.total / 1024 ** 3;
  const usedBytes = mem.total - mem.available;
  const usedGB = usedBytes / 1024 ** 3;

  return {
    cpu: Math.round(load.currentLoad),
    mem: {
      percent: Math.round((usedBytes / mem.total) * 100),
      usedGB: Number(usedGB.toFixed(1)),
      totalGB: Number(totalGB.toFixed(1)),
    },
    battery: {
      hasBattery: battery.hasBattery,
      percent: battery.percent,
      charging: battery.isCharging,
    },
  };
}

module.exports = { power, getBrightness, setBrightness, getStats };

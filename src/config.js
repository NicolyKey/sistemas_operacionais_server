"use strict";

const os = require("os");

/**
 * Configuração do servidor. Pode ser sobrescrita por variáveis de ambiente:
 *   PORT  -> porta TCP (padrão 8787)
 *   TOKEN -> senha/PIN exigido na conexão (padrão "1234")
 */
const config = {
  port: Number(process.env.PORT) || 8787,
  // Token simples de pareamento. Troque por algo seu em produção.
  token: process.env.TOKEN || "1234",
};

/**
 * Descobre o(s) IP(s) IPv4 da máquina na rede local (não-loopback).
 * O celular usa um desses para se conectar.
 */
function getLocalIps() {
  const ifaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

module.exports = { config, getLocalIps };

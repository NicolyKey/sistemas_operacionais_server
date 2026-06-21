"use strict";

const http = require("http");
const os = require("os");
const { WebSocketServer } = require("ws");
const qrcode = require("qrcode-terminal");
const { Bonjour } = require("bonjour-service");

const { config, getLocalIps } = require("./config");
const { handleCommand } = require("./commands");

const HOSTNAME = os.hostname();

// Servidor HTTP simples: responde uma página de status e serve o endpoint /info,
// usado pelo app para validar que está falando com o servidor certo.
const server = http.createServer((req, res) => {
  if (req.url === "/info") {
    // Usado pela varredura de rede do app para identificar este servidor.
    // Não expõe o token — apenas dados de identificação.
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(
      JSON.stringify({
        app: "nicc2-server",
        version: "1.0.0",
        name: HOSTNAME,
        port: config.port,
      })
    );
    return;
  }
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("nicc2-server rodando. Conecte o app via WebSocket.\n");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws, req) => {
  // Autenticação: o token vai na query string (?token=...).
  const url = new URL(req.url, "http://localhost");
  const token = url.searchParams.get("token");

  if (token !== config.token) {
    ws.send(JSON.stringify({ type: "auth_error", message: "Token inválido" }));
    ws.close();
    console.log("✗ Conexão recusada (token inválido) de", req.socket.remoteAddress);
    return;
  }

  console.log("✓ Cliente conectado:", req.socket.remoteAddress);
  ws.send(JSON.stringify({ type: "connected", server: "nicc2-server" }));

  ws.on("message", async (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      ws.send(JSON.stringify({ type: "error", message: "JSON inválido" }));
      return;
    }

    try {
      const reply = await handleCommand(msg);
      if (reply && ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(reply));
      }
    } catch (err) {
      console.error("Erro ao executar comando:", msg.type, err.message);
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify({ type: "error", of: msg.type, message: err.message }));
      }
    }
  });

  ws.on("close", () => console.log("Cliente desconectado:", req.socket.remoteAddress));
  ws.on("error", (err) => console.error("Erro de socket:", err.message));
});

server.listen(config.port, "0.0.0.0", () => {
  const ips = getLocalIps();
  console.log("\n========================================");
  console.log("  nicc2-server  ▶  controle remoto do PC");
  console.log("========================================");
  console.log(`Porta:  ${config.port}`);
  console.log(`Token:  ${config.token}   (configure no app)`);
  console.log("\nEndereços para conectar o celular:");
  ips.forEach((ip) => console.log(`   ws://${ip}:${config.port}`));

  if (ips.length > 0) {
    // QR code com os dados de conexão para parear rápido pelo app.
    const payload = JSON.stringify({ ip: ips[0], port: config.port, token: config.token });
    console.log("\nEscaneie no app para parear automaticamente:\n");
    qrcode.generate(payload, { small: true });
  }
  console.log("\nAguardando conexões...\n");

  // Anuncia o serviço via mDNS/Bonjour para descoberta automática na rede.
  try {
    const bonjour = new Bonjour();
    const service = bonjour.publish({
      name: `nicc2 (${HOSTNAME})`,
      type: "nicc2",
      protocol: "tcp",
      port: config.port,
      txt: { version: "1.0.0", host: HOSTNAME },
    });
    console.log("mDNS: serviço anunciado como _nicc2._tcp\n");

    const shutdown = () => {
      try {
        service.stop?.(() => {});
        bonjour.destroy();
      } catch {}
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.warn("mDNS indisponível (a varredura de rede do app ainda funciona):", err.message);
  }
});

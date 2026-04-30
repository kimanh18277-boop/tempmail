#!/usr/bin/env node
// Quick test: send a message to local SMTP server.
// Usage: node send-test.js to@example.local [host] [port]
import net from "node:net";

const to = process.argv[2] ?? "test@tunaonag.dev";
const host = process.argv[3] ?? "127.0.0.1";
const port = parseInt(process.argv[4] ?? "2525", 10);

const dataBlock =
  [
    `From: "Test Sender" <sender@example.com>`,
    `To: <${to}>`,
    `Subject: Hello from send-test.js`,
    `Date: ${new Date().toUTCString()}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    `This is a plain text test message.`,
    `Generated at ${new Date().toISOString()}.`,
    `.`,
  ].join("\r\n") + "\r\n";

const sock = net.createConnection({ host, port });
let stage = 0;

function send(line) {
  process.stdout.write(`> ${line.split("\r\n")[0]}\n`);
  sock.write(line);
}

sock.on("data", (buf) => {
  const text = buf.toString();
  process.stdout.write(text);
  // Walk through stages on each server reply
  if (stage === 0 && text.startsWith("220")) {
    stage = 1;
    send("EHLO test.local\r\n");
  } else if (stage === 1 && text.startsWith("250")) {
    stage = 2;
    send("MAIL FROM:<sender@example.com>\r\n");
  } else if (stage === 2 && text.startsWith("250")) {
    stage = 3;
    send(`RCPT TO:<${to}>\r\n`);
  } else if (stage === 3 && text.startsWith("250")) {
    stage = 4;
    send("DATA\r\n");
  } else if (stage === 4 && text.startsWith("354")) {
    stage = 5;
    send(dataBlock);
  } else if (stage === 5 && text.startsWith("250")) {
    stage = 6;
    send("QUIT\r\n");
  }
});
sock.on("error", (e) => {
  console.error("send-test error:", e.message);
  process.exit(1);
});
sock.on("end", () => process.exit(0));
sock.on("close", () => process.exit(0));

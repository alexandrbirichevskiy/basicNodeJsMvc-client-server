#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { ListToolsResultSchema } from "@modelcontextprotocol/sdk/types.js";

async function main() {
  console.log("[client] Запуск MCP-клиента…");

  // Транспорт: запускаем ваш сервер как подпроцесс `node index.js`
  const transport = new StdioClientTransport({
    command: "node",
    args: ["index.js"], // путь к вашему MCP-серверу
  });

  // Создаём MCP-клиента (возможности можно оставить пустыми)
  const client = new Client(
    {
      name: "simple-mcp-client",
      version: "1.0.0",
    },
    {
      capabilities: {}, // можно расширять позже
    }
  );

  try {
    // Подключаемся к серверу
    await client.connect(transport);
    console.log("[client] Подключено к MCP-серверу!");

    // Делаем запрос tools/list по протоколу
    const tools = await client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    console.log("[client] Список tools:");
    console.log(JSON.stringify(tools, null, 2));
  } catch (err) {
    console.error("[client] Ошибка:", err);
  } finally {
    // Аккуратно закрываем соединение
    await client.close().catch(() => {});
    transport.close();
    console.log("[client] Соединение закрыто.");
  }
}

main().catch((err) => {
  console.error("[client] Фатальная ошибка:", err);
  process.exit(1);
});

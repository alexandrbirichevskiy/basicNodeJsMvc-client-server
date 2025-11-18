#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ---------- ЛОГ ПРИ ЗАПУСКЕ ----------
console.error("[simple-mcp] Сервер стартовал. Ожидаю подключение MCP-клиента...");

// ---------- СОЗДАЁМ MCP-СЕРВЕР ----------
const server = new McpServer({
  name: "simple-mcp",
  version: "1.1.0"
});

// ---------- РЕГИСТРАЦИЯ TOOLS ----------
// Tool #1: сложение двух чисел
server.registerTool(
  "add",
  {
    title: "Сложить два числа",
    description: "Возвращает сумму a + b",
    inputSchema: {
      a: z.number().describe("Первое число"),
      b: z.number().describe("Второе число")
    },
    outputSchema: {
      result: z.number().describe("Результат сложения")
    }
  },
  async ({ a, b }) => {
    const output = { result: a + b };

    return {
      content: [
        { type: "text", text: JSON.stringify(output) }
      ],
      structuredContent: output
    };
  }
);

// Tool #2: echo (вернуть то, что прислали)
server.registerTool(
  "echo",
  {
    title: "Эхо",
    description: "Возвращает входной текст без изменений",
    inputSchema: {
      text: z.string().describe("Текст для возврата")
    },
    outputSchema: {
      text: z.string().describe("Возвращаемый текст")
    }
  },
  async ({ text }) => {
    return {
      content: [
        { type: "text", text: JSON.stringify({ text }) }
      ],
      structuredContent: { text }
    };
  }
);

// ---------- ЗАПУСК ЧЕРЕЗ STDIO ----------
async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);

  // Лог когда клиент подключился
  console.error("[simple-mcp] MCP-клиент подключился.");
}

// Аккуратная обработка завершения
process.stdin.on("close", () => {
  console.error("[simple-mcp] stdin закрыт. Завершаю работу.");
  server.close();
});

main().catch((err) => {
  console.error("[simple-mcp] Фатальная ошибка:", err);
  process.exit(1);
});

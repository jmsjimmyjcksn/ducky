// src/server.ts
import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

// src/schema.ts
var LORE_KINDS = [
  "birthday",
  "like",
  "dislike",
  "family",
  "pet",
  "work",
  "event",
  "worry",
  "win",
  "joke",
  "preference",
  "note",
  "milestone"
];
var MAX_TRANSCRIPT = 4e3;
var MAX_NAME = 80;
var MAX_POND = 50;
var extractJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["personName", "memories", "quests", "followUps"],
  properties: {
    personName: { type: "string" },
    memories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "title", "detail", "aboutDate"],
        properties: {
          kind: { type: "string", enum: [...LORE_KINDS] },
          title: { type: "string" },
          detail: { type: "string" },
          aboutDate: { type: ["string", "null"] }
        }
      }
    },
    quests: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "sourceLine", "energyMinutes", "dueAt"],
        properties: {
          title: { type: "string" },
          sourceLine: { type: "string" },
          energyMinutes: { type: "integer" },
          dueAt: { type: ["string", "null"] }
        }
      }
    },
    followUps: {
      type: "array",
      items: { type: "string" }
    }
  }
};

// src/validate.ts
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function clip(value, max) {
  return value.trim().slice(0, max);
}
function readExtractRequest(value) {
  if (!isRecord(value)) {
    return null;
  }
  if (typeof value.transcript !== "string") {
    return null;
  }
  const transcript = value.transcript.trim();
  if (!transcript || transcript.length > MAX_TRANSCRIPT) {
    return null;
  }
  const selected = value.selectedPersonName == null ? null : typeof value.selectedPersonName === "string" ? clip(value.selectedPersonName, MAX_NAME) || null : null;
  if (value.selectedPersonName != null && typeof value.selectedPersonName !== "string") {
    return null;
  }
  if (!Array.isArray(value.pondNames) || value.pondNames.length > MAX_POND) {
    return null;
  }
  const pondNames = [];
  for (const name of value.pondNames) {
    if (typeof name !== "string") {
      return null;
    }
    const trimmed = clip(name, MAX_NAME);
    if (trimmed) {
      pondNames.push(trimmed);
    }
  }
  return { transcript, selectedPersonName: selected, pondNames };
}
function isKind(value) {
  return typeof value === "string" && LORE_KINDS.includes(value);
}
function dayOrNull(value) {
  if (value == null) {
    return null;
  }
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  return value;
}
function readExtractResult(value) {
  if (!isRecord(value) || typeof value.personName !== "string") {
    return null;
  }
  if (!Array.isArray(value.memories) || !Array.isArray(value.quests) || !Array.isArray(value.followUps)) {
    return null;
  }
  const memories = [];
  for (const item of value.memories.slice(0, 12)) {
    if (!isRecord(item) || !isKind(item.kind) || typeof item.title !== "string" || typeof item.detail !== "string") {
      return null;
    }
    memories.push({
      kind: item.kind,
      title: clip(item.title, 80),
      detail: clip(item.detail, 280),
      aboutDate: dayOrNull(item.aboutDate)
    });
  }
  const quests = [];
  for (const item of value.quests.slice(0, 8)) {
    if (!isRecord(item) || typeof item.title !== "string" || typeof item.sourceLine !== "string") {
      return null;
    }
    const minutes = typeof item.energyMinutes === "number" ? Math.round(item.energyMinutes) : 2;
    quests.push({
      title: clip(item.title, 120),
      sourceLine: clip(item.sourceLine, 160),
      energyMinutes: Math.min(30, Math.max(1, minutes)),
      dueAt: dayOrNull(item.dueAt)
    });
  }
  const followUps = value.followUps.filter((item) => typeof item === "string").map((item) => clip(item, 120)).filter(Boolean).slice(0, 3);
  return {
    personName: clip(value.personName, MAX_NAME) || "Someone",
    memories: memories.filter((item) => item.title),
    quests: quests.filter((item) => item.title),
    followUps
  };
}
function separateThoughtsAndQuests(result) {
  const questTitles = new Set(result.quests.map((quest) => quest.title.toLowerCase()));
  return {
    ...result,
    memories: result.memories.filter((memory) => !questTitles.has(memory.title.toLowerCase())),
    quests: result.quests.filter((quest) => quest.title.trim().length > 0)
  };
}

// src/model.ts
var SYSTEM = `You draft a Ducktin debrief. Separate two things.
Thought notes are facts, preferences, life updates, feelings, or context about the person. They are not tasks.
Quests are concrete actions the user could choose to do: a check-in, errand, promise, or follow-up. Quests are offers, never orders.
Do not turn a plain fact into a quest unless the speaker asked for an action or a dated event clearly needs a check-in.
Match personName to selectedPersonName or one of pondNames when the transcript supports it.
Return only the JSON schema.`;
var DEFAULT_MODEL = "openai/gpt-4o-mini";
var OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
var OPENAI_URL = "https://api.openai.com/v1/chat/completions";
var OPENROUTER_REFERER = "https://ducktin-legal.apps.grok.bot";
function resolveProvider(env = process.env) {
  const model = env.DEBRIEF_MODEL?.trim() || DEFAULT_MODEL;
  const openRouterKey = env.OPENROUTER_API_KEY?.trim() ?? "";
  if (openRouterKey) {
    return {
      apiKey: openRouterKey,
      endpoint: OPENROUTER_URL,
      model,
      headers: {
        "HTTP-Referer": env.DEBRIEF_HTTP_REFERER?.trim() || OPENROUTER_REFERER,
        "X-Title": "Ducktin"
      }
    };
  }
  const openAiKey = env.OPENAI_API_KEY?.trim() ?? "";
  if (openAiKey) {
    return {
      apiKey: openAiKey,
      endpoint: OPENAI_URL,
      model: model.startsWith("openai/") ? model.slice("openai/".length) : model
    };
  }
  throw new Error("missing_api_key");
}
function jsonSchemaFormat() {
  return {
    type: "json_schema",
    json_schema: {
      name: "debrief_extract",
      strict: true,
      schema: extractJsonSchema
    }
  };
}
function looksUnsupported(status, body) {
  if (status !== 400 && status !== 404 && status !== 422) {
    return false;
  }
  return /response_format|json_schema|structured output|not support/i.test(body);
}
function extractJson(content) {
  const trimmed = content.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return JSON.parse(fenced?.[1] ?? trimmed);
}
async function complete(config, request, fetchImpl, structured) {
  const response = await fetchImpl(config.endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      ...config.headers
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0,
      ...structured ? { response_format: jsonSchemaFormat() } : {},
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: JSON.stringify({
            transcript: request.transcript,
            selectedPersonName: request.selectedPersonName,
            pondNames: request.pondNames
          })
        }
      ]
    })
  });
  return { ok: response.ok, status: response.status, body: await response.text() };
}
function readDraft(body) {
  const payload = JSON.parse(body);
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("model_empty");
  }
  const parsed = readExtractResult(extractJson(content));
  if (!parsed) {
    throw new Error("model_schema");
  }
  return separateThoughtsAndQuests(parsed);
}
function createModelCaller(config, fetchImpl = fetch) {
  return async (request) => {
    const first = await complete(config, request, fetchImpl, true);
    if (first.ok) {
      return readDraft(first.body);
    }
    if (!looksUnsupported(first.status, first.body)) {
      throw new Error("model_failed");
    }
    const second = await complete(config, request, fetchImpl, false);
    if (!second.ok) {
      throw new Error("model_failed");
    }
    return readDraft(second.body);
  };
}
function createCallerFromEnv(env = process.env, fetchImpl = fetch) {
  return createModelCaller(resolveProvider(env), fetchImpl);
}

// src/server.ts
var WINDOW_MS = 6e4;
var MAX_PER_WINDOW = 30;
var MAX_TRACKED_CLIENTS = 2e3;
var hits = /* @__PURE__ */ new Map();
function clientKey(req) {
  return req.socket.remoteAddress ?? "unknown";
}
function pruneHits(now) {
  if (hits.size < MAX_TRACKED_CLIENTS) {
    return;
  }
  for (const [key, value] of hits) {
    if (value.resetAt <= now) {
      hits.delete(key);
    }
  }
  if (hits.size >= MAX_TRACKED_CLIENTS) {
    const oldest = hits.keys().next().value;
    if (oldest) {
      hits.delete(oldest);
    }
  }
}
function allow(req) {
  const key = clientKey(req);
  const now = Date.now();
  pruneHits(now);
  const current = hits.get(key);
  if (!current || current.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_PER_WINDOW) {
    return false;
  }
  current.count += 1;
  return true;
}
function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}
function pathOf(req) {
  return (req.url ?? "/").split("?")[0] ?? "/";
}
function modelConfigured() {
  return Boolean(process.env.OPENROUTER_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim());
}
function secretsMatch(header, secret) {
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  if (actual.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(actual, expected);
}
async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > 16384) {
      throw new Error("too_big");
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString("utf8");
}
function createDebriefServer(callModel, sharedSecret) {
  return createServer((req, res) => {
    void (async () => {
      try {
        const path = pathOf(req);
        if (req.method === "GET" && (path === "/health" || path === "/")) {
          send(res, 200, { ok: true, modelConfigured: modelConfigured() });
          return;
        }
        if (req.method !== "POST" || path !== "/v1/debrief/extract") {
          send(res, 404, { error: "not_found" });
          return;
        }
        const secret = (sharedSecret ?? process.env.DEBRIEF_SHARED_SECRET ?? "").trim();
        if (!secret) {
          send(res, 503, { error: "secret_unconfigured" });
          return;
        }
        if (!secretsMatch(req.headers.authorization ?? "", secret)) {
          send(res, 401, { error: "unauthorized" });
          return;
        }
        if (!allow(req)) {
          send(res, 429, { error: "rate_limited" });
          return;
        }
        try {
          const raw = await readBody(req);
          const parsed = readExtractRequest(JSON.parse(raw));
          if (!parsed) {
            send(res, 400, { error: "invalid_request" });
            return;
          }
          const result = await callModel(parsed);
          send(res, 200, result);
        } catch (error) {
          const message = error instanceof Error ? error.message : "";
          send(res, message === "missing_api_key" ? 503 : 502, {
            error: message === "missing_api_key" ? "model_unconfigured" : "extract_failed"
          });
        }
      } catch {
        if (!res.headersSent) {
          send(res, 500, { error: "extract_failed" });
        }
      }
    })();
  });
}
async function callFromEnv(request) {
  return createCallerFromEnv()(request);
}
var server = createDebriefServer(callFromEnv);
var server_default = server;
var entry = process.argv[1] ?? "";
var isMain = entry.endsWith("server.ts") || entry.endsWith("server.js");
if (isMain) {
  const port = Number(process.env.PORT ?? 8787);
  server.listen(port, "0.0.0.0", () => {
    console.log(`debrief extract listening on ${port}`);
  });
}
export {
  createDebriefServer,
  server_default as default
};

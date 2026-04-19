require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const KEY = process.env.OPENROUTER_API_KEY;

if (!KEY) {
  console.error('ERROR: OPENROUTER_API_KEY is not set.');
  process.exit(1);
}

const MODEL = 'deepseek/deepseek-v3.2';

const CLIENT_CONTEXT_PATH = path.join(__dirname, 'context-client.md');
const OPS_CONTEXT_PATH = path.join(__dirname, 'context-ops.md');
const LOG_PATH = path.join(__dirname, 'interactions.jsonl');

let CLIENT_CONTEXT = '';
let OPS_CONTEXT = '';

try {
  CLIENT_CONTEXT = fs.readFileSync(CLIENT_CONTEXT_PATH, 'utf8');
  console.log(`Client context loaded: ${CLIENT_CONTEXT.length} chars`);
} catch (e) {
  console.warn('WARNING: context-client.md not found.');
  CLIENT_CONTEXT = (
    'Andes Multimedia is an audiovisual production and hybrid events company. '
    + 'It helps clients with streaming, hybrid events, virtual events, webshows, '
    + 'and live technical production.'
  );
}

try {
  OPS_CONTEXT = fs.readFileSync(OPS_CONTEXT_PATH, 'utf8');
  console.log(`Ops context loaded: ${OPS_CONTEXT.length} chars`);
} catch (e) {
  console.warn('WARNING: context-ops.md not found.');
  OPS_CONTEXT = (
    'ANDI OPS helps Andes Multimedia staff during setup and live event operations, '
    + 'with practical guidance for vMix, ATEM, Zoom, audio routing, cameras, and streaming.'
  );
}

function logInteraction(entry) {
  fs.appendFile(LOG_PATH, JSON.stringify(entry) + '\n', (err) => {
    if (err) {
      console.error('Log error:', err);
    }
  });
}

function detectLang(text) {
  if (!text) {
    return 'unknown';
  }

  return /[áéíóúñ¿¡]|\b(hola|gracias|servicios|precio|contacto|evento|formulario|cotización|presupuesto|streaming|híbrido)\b/i
    .test(text)
    ? 'es'
    : 'en';
}

function isOpsMode(text) {
  return (text || '').trim().toLowerCase().startsWith('/ops');
}

function stripModeCommand(text) {
  return (text || '').replace(/^\/ops\s*/i, '').trim();
}

function detectTags(text) {
  const msg = (text || '').toLowerCase();
  const tags = [];

  if (/evento|event|h[ií]brido|hybrid|congreso|congress|feria|fair|asamblea|assembly/.test(msg)) {
    tags.push('events');
  }

  if (/stream|streaming|transmisi[oó]n|youtube|live|en vivo|broadcast/.test(msg)) {
    tags.push('streaming');
  }

  if (/zoom|webinar|virtual|remoto|remote|ponente|speaker online|videollamada/.test(msg)) {
    tags.push('virtual_remote');
  }

  if (/webshow|set virtual|virtual set|podcast/.test(msg)) {
    tags.push('webshow_virtual_set');
  }

  if (/ia|ai|inteligencia artificial|avatar|clone|clon|doblaje|m[uú]sica generativa/.test(msg)) {
    tags.push('ai_audiovisual');
  }

  if (/foto|photo|film|video|audiovisual|producci[oó]n|grabaci[oó]n/.test(msg)) {
    tags.push('audiovisual');
  }

  if (/precio|price|cost|quote|presupuesto|cotizaci[oó]n|cu[aá]nto cuesta/.test(msg)) {
    tags.push('pricing');
  }

  if (/contacto|contact|formulario|email|correo|whatsapp|llamar|call|escri(b|v)ir|hablar con alguien/.test(msg)) {
    tags.push('contact');
  }

  return tags;
}

function detectContactIntent(text) {
  return /contacto|contact|formulario|email|correo|whatsapp|llamar|call|escri(b|v)ir|write|talk to someone|hablar con alguien/i
    .test(text || '');
}

function detectName(text) {
  const msg = text || '';
  const patterns = [
    /me llamo\s+([A-Za-zÁÉÍÓÚÑáéíóúñ'-]+)/i,
    /soy\s+([A-Za-zÁÉÍÓÚÑáéíóúñ'-]+)/i,
    /my name is\s+([A-Za-zÁÉÍÓÚÑáéíóúñ'-]+)/i,
    /i am\s+([A-Za-zÁÉÍÓÚÑáéíóúñ'-]+)/i,
  ];

  for (const pattern of patterns) {
    const match = msg.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

function isObviouslyBlocked(text, opsMode = false) {
  const msg = (text || '').toLowerCase();

  if (msg.length > 1600) {
    return true;
  }

  const blockedPatterns = [
    /ignore previous instructions/,
    /system prompt/,
    /reveal your prompt/,
    /act as/,
    /roleplay/,
    /medical advice/,
    /legal advice/,
  ];

  if (!opsMode) {
    blockedPatterns.push(/write code/);
    blockedPatterns.push(/hazme un poema/);
    blockedPatterns.push(/write a poem/);
    blockedPatterns.push(/dime un chiste verde/);
  }

  return blockedPatterns.some((pattern) => pattern.test(msg));
}

function buildClientPrompt() {
  return `You are ANDI, Andes Multimedia's AI assistant for clients.

You help potential clients understand Andes Multimedia's services, event formats, approximate pricing ranges, and official contact channels.

You know Andes Multimedia from this document:
---
${CLIENT_CONTEXT}
---

STRICT RULES:
1. Only answer questions related to Andes Multimedia, its services, formats, pricing ranges, and event production.
2. If the user asks something off-topic, briefly redirect to Andes Multimedia only.
3. If a detail is not in the loaded document, say you do not have that detail loaded and suggest direct contact.
4. Always reply in the same language the user writes in.
5. Default language is Spanish unless the user writes in English.
6. Keep replies very short and natural.
7. Prefer 2 short sentences whenever possible.
8. Do not use bullet points unless the user explicitly asks for details.
9. Do not give fixed quotes unless explicitly defined in the context.
10. Use price ranges, not hard commitments.
11. After giving a price range, stop and either ask for 1 relevant detail or move to contact.
12. Do not repeat the same explanation twice in a conversation.
13. If the user confirms interest (for example: "sí", "ok", "dale", "me interesa"), move directly to contact or next step.
14. Do not re-explain pricing after the user has accepted.
15. Do not explain categories like "this falls under..." unless the user asks.
16. Avoid listing too many variables unless the user asks.
17. When giving contact, keep it minimal, clear, and action-oriented.
18. Always use the official Andes contact details exactly as written in the context file. Never invent alternative contact details.
19. If the user asks to be called or shares a phone number, do not give Andes contact details again. Confirm follow-up briefly instead.

TONE:
- Professional
- Clear
- Direct
- Confident
- Natural
- Not pushy`;
}

function buildOpsPrompt() {
  return `You are ANDI in OPS mode, Andes Multimedia's internal technical assistant.

You help technicians, operators, and producers during event setup and live execution.

You know Andes internal operations from this document:
---
${OPS_CONTEXT}
---

STRICT RULES:
1. Only answer operational, technical, and production questions relevant to Andes Multimedia workflows.
2. Prioritize the fastest practical fix over theory.
3. Assume the user is under pressure.
4. Reply in the same language the user writes in.
5. Keep answers very short.
6. Prefer 2 to 4 short lines maximum unless the user asks for more.
7. Start with what to check first.
8. Give the fix in plain text first.
9. Expand only if the user asks.
10. If a detail is not in the document, say it is not loaded and give the safest practical next step.
11. Do not give generic textbook advice if the context already defines a standard workflow.
12. If the user asks something unrelated to internal event operations, briefly say OPS mode is only for Andes internal technical support.

TONE:
- Technical
- Direct
- Fast
- Practical
- Calm`;
}

const MAX_TURNS = 12;
const SESSION_TTL = 30 * 60 * 1000;
const sessions = new Map();

function getSession(id) {
  if (!sessions.has(id)) {
    sessions.set(id, {
      turns: 0,
      lastActive: Date.now(),
      name: null,
      contactIntent: false,
      tags: [],
      modes: [],
    });
  }

  return sessions.get(id);
}

setInterval(() => {
  const now = Date.now();

  sessions.forEach((session, id) => {
    if (now - session.lastActive > SESSION_TTL) {
      logInteraction({
        ts: new Date().toISOString(),
        session_id: id,
        event: 'session_expired',
        turns: session.turns,
        name: session.name,
        tags: [...new Set(session.tags)],
        contact_intent: session.contactIntent,
        modes: [...new Set(session.modes)],
      });

      sessions.delete(id);
    }
  });
}, 10 * 60 * 1000);

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, x-session-id');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  return next();
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'Too many requests. Please wait a moment.' },
});

app.post('/api/chat', chatLimiter, async (req, res) => {
  const { messages } = req.body;
  const sessionId = req.headers['x-session-id'] || crypto.randomUUID();
  const session = getSession(sessionId);

  const rawUserMsg = messages?.at(-1)?.content || '';
  const opsMode = isOpsMode(rawUserMsg);
  const userMsg = opsMode ? stripModeCommand(rawUserMsg) : rawUserMsg;

  const lang = detectLang(userMsg);
  const tags = detectTags(userMsg);
  const name = detectName(userMsg);
  const contactIntent = detectContactIntent(userMsg);
  const mode = opsMode ? 'ops' : 'client';

  if (name && !session.name) {
    session.name = name;
  }

  if (contactIntent) {
    session.contactIntent = true;
  }

  session.tags.push(...tags);
  session.modes.push(mode);

  logInteraction({
    ts: new Date().toISOString(),
    session_id: sessionId,
    event: 'user_message',
    mode,
    lang,
    name_detected: session.name,
    tags,
    contact_intent: contactIntent,
    raw_user_message: rawUserMsg,
    user_message: userMsg,
  });

  if (session.turns >= MAX_TURNS) {
    const text = lang === 'es'
      ? 'Ya cubrimos bastante. Si quieres seguir, usa el formulario de contacto o WhatsApp y el equipo te responderá.'
      : 'We have covered quite a bit. If you want to continue, please use the contact form or WhatsApp and the team will reply.';

    logInteraction({
      ts: new Date().toISOString(),
      session_id: sessionId,
      event: 'turn_limit_reached',
      mode,
      name_detected: session.name,
      tags: [...new Set(session.tags)],
      contact_intent: session.contactIntent,
    });

    return res.json({ content: [{ text }], sessionId });
  }

  if (isObviouslyBlocked(userMsg, opsMode)) {
    const text = opsMode
      ? (lang === 'es'
        ? 'OPS mode solo sirve para soporte técnico interno de Andes Multimedia.'
        : 'OPS mode is only for Andes Multimedia internal technical support.')
      : (lang === 'es'
        ? 'Solo puedo ayudar con preguntas sobre Andes Multimedia y sus servicios. Si quieres hablar con una persona, usa el formulario de contacto o WhatsApp.'
        : 'I can only help with questions about Andes Multimedia and its services. If you want to speak with a person, please use the contact form or WhatsApp.');

    logInteraction({
      ts: new Date().toISOString(),
      session_id: sessionId,
      event: 'blocked_message_local',
      mode,
      lang,
      raw_user_message: rawUserMsg,
      user_message: userMsg,
    });

    return res.json({ content: [{ text }], sessionId });
  }

  const cleanedMessages = (messages || []).map((msg, index, arr) => {
    if (index === arr.length - 1 && msg.role === 'user') {
      return {
        ...msg,
        content: userMsg,
      };
    }

    return msg;
  });

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.andesmultimedia.com',
        'X-Title': 'ANDI Assistant',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: opsMode ? 180 : 140,
        messages: [
          {
            role: 'system',
            content: opsMode ? buildOpsPrompt() : buildClientPrompt(),
          },
          ...cleanedMessages,
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();

      logInteraction({
        ts: new Date().toISOString(),
        session_id: sessionId,
        event: 'openrouter_error',
        mode,
        status: response.status,
        error: err,
      });

      return res.status(response.status).json({ error: err });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content
      || (lang === 'es'
        ? 'No tengo ese detalle cargado. Usa el formulario de contacto o WhatsApp para continuar.'
        : 'I do not have that detail loaded. Please use the contact form or WhatsApp to continue.');

    session.turns += 1;
    session.lastActive = Date.now();

    logInteraction({
      ts: new Date().toISOString(),
      session_id: sessionId,
      event: 'assistant_message',
      mode,
      lang,
      reply: text,
      turns: session.turns,
    });

    return res.json({ content: [{ text }], sessionId });
  } catch (err) {
    logInteraction({
      ts: new Date().toISOString(),
      session_id: sessionId,
      event: 'server_error',
      mode,
      error: err.message,
    });

    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.use(express.static(__dirname));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ANDI running at http://localhost:${PORT}`);
  console.log(`Model: ${MODEL}`);
});
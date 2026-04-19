(function () {
  const script = document.currentScript;
  const primary = script.getAttribute('data-primary') || '#1A1A17';
  const botName = script.getAttribute('data-name') || 'ANDI';
  const serverUrl = script.src.replace('/embed.js', '');
  const whatsapp = script.getAttribute('data-whatsapp') || '+593 99 449 3913';
  const directCall = script.getAttribute('data-direct-call') || '+593 99 968 6972';
  const email = script.getAttribute('data-email') || 'hola@andesmultimedia.com';
  const autoOpenDelay = Number(script.getAttribute('data-auto-open-ms') || 5000);

  const welcome = script.getAttribute('data-welcome')
    || `Hola. Soy ${botName}, asistente de Andes Multimedia. Puedo ayudarte con streaming, eventos híbridos y producción técnica.`;

  const sessionId = Math.random().toString(36).slice(2);
  const autoOpenKey = 'andi_auto_opened';

  const style = document.createElement('style');
  style.textContent = `
    #andi-chat-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: ${primary};
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(0, 0, 0, .2);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform .2s ease;
    }

    #andi-chat-btn:hover {
      transform: scale(1.08);
    }

    #andi-chat-btn svg {
      width: 24px;
      height: 24px;
      color: #fff;
    }

    #andi-chat-box {
      position: fixed;
      bottom: 88px;
      right: 24px;
      z-index: 9998;
      width: 340px;
      height: 460px;
      background: #fff;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      font-family: system-ui, sans-serif;
      font-size: 14px;
      box-shadow: 0 8px 40px rgba(0, 0, 0, .15);
      overflow: hidden;
      transform: scale(0);
      transform-origin: bottom right;
      transition: transform .25s cubic-bezier(.34, 1.56, .64, 1), opacity .2s;
      opacity: 0;
      pointer-events: none;
    }

    #andi-chat-box.open {
      transform: scale(1);
      opacity: 1;
      pointer-events: all;
    }

    .sc-header {
      background: ${primary};
      color: #fff;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .sc-header-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #4ade80;
    }

    .sc-header-name {
      font-weight: 700;
      font-size: 13px;
      flex: 1;
    }

    .sc-header-close {
      background: none;
      border: none;
      color: rgba(255, 255, 255, .75);
      cursor: pointer;
      font-size: 18px;
      line-height: 1;
      padding: 0;
    }

    .sc-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #fff;
    }

    .sc-msg {
      max-width: 82%;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .sc-msg.bot {
      align-self: flex-start;
    }

    .sc-msg.user {
      align-self: flex-end;
    }

    .sc-bubble {
      padding: 9px 13px;
      border-radius: 12px;
      line-height: 1.5;
      font-size: 13px;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .sc-msg.bot .sc-bubble {
      background: #f4f4f2;
      color: #1a1a17;
      border-radius: 2px 12px 12px 12px;
    }

    .sc-msg.user .sc-bubble {
      background: ${primary};
      color: #fff;
      border-radius: 12px 2px 12px 12px;
    }

    .sc-time {
      font-size: 10px;
      color: #aaa;
    }

    .sc-msg.user .sc-time {
      text-align: right;
    }

    .sc-typing {
      display: flex;
      gap: 4px;
      padding: 9px 13px;
      background: #f4f4f2;
      border-radius: 2px 12px 12px 12px;
      width: fit-content;
    }

    .sc-typing span {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #aaa;
      animation: sc-dot 1.2s ease-in-out infinite;
    }

    .sc-typing span:nth-child(2) {
      animation-delay: .2s;
    }

    .sc-typing span:nth-child(3) {
      animation-delay: .4s;
    }

    @keyframes sc-dot {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-5px); }
    }

    .sc-input-row {
      border-top: 1px solid rgba(0, 0, 0, .09);
      display: flex;
      background: #fff;
    }

    .sc-input {
      flex: 1;
      padding: 12px 14px;
      border: none;
      outline: none;
      font-family: inherit;
      font-size: 13px;
      resize: none;
      background: transparent;
      color: #1a1a17;
    }

    .sc-send {
      padding: 12px 14px;
      border: none;
      background: none;
      border-left: 1px solid rgba(0, 0, 0, .09);
      cursor: pointer;
      color: #aaa;
      transition: color .2s ease;
    }

    .sc-send:hover {
      color: ${primary};
    }

    .sc-branding {
      text-align: center;
      padding: 6px;
      font-size: 10px;
      color: #b8b8b8;
      letter-spacing: .02em;
      border-top: 1px solid rgba(0, 0, 0, .05);
      background: #fafafa;
    }

    .sc-branding a {
      color: inherit;
      text-decoration: none;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'andi-chat-btn';
  btn.title = `Chat con ${botName}`;
  btn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  `;

  const box = document.createElement('div');
  box.id = 'andi-chat-box';
  box.innerHTML = `
    <div class="sc-header">
      <div class="sc-header-dot"></div>
      <span class="sc-header-name">${botName}</span>
      <button class="sc-header-close" id="sc-close" aria-label="Cerrar chat">X</button>
    </div>
    <div class="sc-messages" id="sc-msgs"></div>
    <div class="sc-input-row">
      <textarea
        class="sc-input"
        id="sc-input"
        rows="1"
        placeholder="Cuéntame qué tipo de evento tienes..."
      ></textarea>
      <button class="sc-send" id="sc-send-btn" aria-label="Enviar mensaje">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M2 8l12-6-6 12-2-4-4-2z"/>
        </svg>
      </button>
    </div>
    <div class="sc-branding">Powered by <a href="https://www.stragta.com" target="_blank" rel="noopener noreferrer">Stragta</a></div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(box);

  let history = [];
  let loading = false;

  function timeFmt() {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/[^\d+]/g, '');
  }

  function waPhone(phone) {
    return normalizePhone(phone).replace(/^\+/, '');
  }

  function getLastUserMessage() {
    const lastUser = [...history].reverse().find((m) => m.role === 'user');
    return lastUser?.content || '';
  }

  function isOpsMessage(text) {
    return (text || '').trim().toLowerCase().startsWith('/ops');
  }

  function getLastClientMessage() {
    const lastClient = [...history]
      .reverse()
      .find((m) => m.role === 'user' && !isOpsMessage(m.content));

    return lastClient?.content || '';
  }

  function buildWhatsAppUrl() {
    const lastClientMsg = getLastClientMessage();
    const baseMessage = lastClientMsg
      ? `Hola, vengo del chat de ANDI. Quisiera una propuesta para esto: ${lastClientMsg}`
      : 'Hola, vengo del chat de ANDI y quisiera una propuesta.';

    return `https://wa.me/${waPhone(whatsapp)}?text=${encodeURIComponent(baseMessage)}`;
  }

function phonePattern(phone) {
  const digits = waPhone(phone);

  if (digits.length < 8) {
    return null;
  }

  const pattern = digits.split('').join('[\\s\\-]*');
  return new RegExp(`\\+?[\\s\\-]*${pattern}`, 'g');
}

function linkify(text) {
  let t = escapeHtml(text);
  const lastUserMsg = getLastUserMessage();
  const opsModeActive = isOpsMessage(lastUserMsg);

  if (!opsModeActive) {
    const whatsappUrl = buildWhatsAppUrl();
    const whatsappPattern = phonePattern(whatsapp);
    const directCallPattern = phonePattern(directCall);
    const directCallHref = `tel:${normalizePhone(directCall)}`;

    if (whatsappPattern) {
      t = t.replace(
        whatsappPattern,
        `<a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">$&</a>`
      );
    }

    if (directCallPattern) {
      t = t.replace(
        directCallPattern,
        `<a href="${directCallHref}" style="color:inherit;text-decoration:underline;">$&</a>`
      );
    }
  }

  return t.replace(/\n/g, '<br>');
}

// ==============================
// LEAD CAPTURE (FORM BRIDGE)
// ==============================

let leadData = {
  name: '',
  email: '',
  phone: '',
  requestedCall: false,
};

// ---- Extractors ----

function extractEmail(text) {
  const match = String(text || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : '';
}

function extractPhone(text) {
  const match = String(text || '').match(/(?:\+?\d[\d\s\-()]{7,}\d)/);
  return match ? match[0].trim() : '';
}

function extractName(text) {
  const match = String(text || '').match(/(?:me llamo|soy)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ' -]+)/i);
  return match ? match[1].trim() : '';
}

function detectCallRequest(text) {
  return /ll[aá]menme|llamarme|me pueden llamar|quiero que me llamen|call me/i.test(text || '');
}

// ---- Update lead data ----

function updateLeadData(text) {
  const emailFound = extractEmail(text);
  const phoneFound = extractPhone(text);
  const nameFound = extractName(text);

  if (emailFound) leadData.email = emailFound;
  if (phoneFound) leadData.phone = phoneFound;
  if (nameFound) leadData.name = nameFound;
  if (detectCallRequest(text)) leadData.requestedCall = true;
}

// ---- Lead trigger ----

function shouldCaptureLead(text) {
  return (
    detectCallRequest(text)
    || !!extractPhone(text)
    || !!extractEmail(text)
    || /proforma|propuesta|cotizaci[oó]n|quote/i.test(text || '')
  );
}

// ---- Build summary ----

function getLastClientSummary() {
  const lastClient = [...history]
    .reverse()
    .find((m) => m.role === 'user' && !isOpsMessage(m.content));

  return lastClient?.content || '';
}

// ---- Submit to existing form ----

function submitLeadToForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const tsInput = document.getElementById('ts');

  if (!form || !nameInput || !emailInput || !messageInput) {
    return false;
  }

  const summary = getLastClientSummary();

  nameInput.value = 'ANDI';
  emailInput.value = 'andi@andesmultimedia.com';

  messageInput.value = [
    'Lead capturado desde chat ANDI',
    'Fuente: chat_andi',
    leadData.requestedCall ? 'Solicitó llamada: sí' : '',
    leadData.name ? `Nombre: ${leadData.name}` : '',
    leadData.phone ? `Teléfono: ${leadData.phone}` : '',
    leadData.email ? `Email: ${leadData.email}` : '',
    summary ? `Interés: ${summary}` : '',
  ].filter(Boolean).join('\n');

  if (tsInput) {
    tsInput.value = Date.now().toString();
  }

  form.requestSubmit();
  return true;
}
  function addMsg(role, text) {
    const wall = document.getElementById('sc-msgs');
    const d = document.createElement('div');
    d.className = `sc-msg ${role}`;
    d.innerHTML = `
      <div class="sc-bubble">${linkify(text)}</div>
      <div class="sc-time">${timeFmt()}</div>
    `;
    wall.appendChild(d);
    wall.scrollTop = wall.scrollHeight;
  }

  function showTyping() {
    const wall = document.getElementById('sc-msgs');
    const d = document.createElement('div');
    d.id = 'sc-typing';
    d.className = 'sc-msg bot';
    d.innerHTML = `
      <div class="sc-typing">
        <span></span><span></span><span></span>
      </div>
    `;
    wall.appendChild(d);
    wall.scrollTop = wall.scrollHeight;
  }

  function rmTyping() {
    const t = document.getElementById('sc-typing');
    if (t) {
      t.remove();
    }
  }

  function fallbackMessage() {
    return (
      'No puedo conectarme ahora mismo. '
      + `Escríbenos por WhatsApp: ${whatsapp} `
      + `o por email: ${email}`
    );
  }

  function openChat() {
    const wasClosed = !box.classList.contains('open');
    box.classList.add('open');

    if (wasClosed && history.length === 0) {
      setTimeout(() => {
        addMsg('bot', welcome);
      }, 220);
    }
  }

  async function send(txt) {
    const inp = document.getElementById('sc-input');
    const msg = (txt || inp.value).trim();

    if (!msg || loading) {
      return;
    }

    inp.value = '';
    addMsg('user', msg);
    history.push({ role: 'user', content: msg });
    updateLeadData(msg);
    loading = true;
    showTyping();

    try {
      const res = await fetch(`${serverUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-session-id': sessionId,
        },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();
      const reply = data.content?.[0]?.text || fallbackMessage();

      rmTyping();
      addMsg('bot', reply);
      history.push({ role: 'assistant', content: reply });
      if (!isOpsMessage(msg) && shouldCaptureLead(msg)) {
  submitLeadToForm();
}
    } catch (err) {
      rmTyping();
      addMsg('bot', fallbackMessage());
    }

    loading = false;
  }

  btn.addEventListener('click', () => {
    if (box.classList.contains('open')) {
      box.classList.remove('open');
    } else {
      openChat();
    }
  });

  document.getElementById('sc-close').addEventListener('click', () => {
    box.classList.remove('open');
  });

  document.getElementById('sc-send-btn').addEventListener('click', () => {
    send();
  });

  document.getElementById('sc-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  if (!sessionStorage.getItem(autoOpenKey)) {
    setTimeout(() => {
      openChat();
      sessionStorage.setItem(autoOpenKey, '1');
    }, autoOpenDelay);
  }
})();
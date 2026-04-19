(function () {
  const script = document.currentScript;
  const primary = script.getAttribute('data-primary') || '#1A1A17';
  const accent = script.getAttribute('data-accent') || '#2563eb';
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
    #andi-chat-btn,
    #andi-chat-box,
    #andi-chat-box *,
    #andi-chat-box *::before,
    #andi-chat-box *::after {
      box-sizing: border-box;
    }

    #andi-chat-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: ${accent};
      border: 1px solid rgba(255, 255, 255, .18);
      cursor: pointer;
      box-shadow: 0 12px 30px rgba(0, 0, 0, .35);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform .2s ease, box-shadow .2s ease, filter .2s ease;
      padding: 0;
      margin: 0;
      appearance: none;
      -webkit-appearance: none;
    }

    #andi-chat-btn:hover {
      transform: scale(1.06);
      box-shadow: 0 16px 36px rgba(0, 0, 0, .42);
      filter: brightness(1.04);
    }

    #andi-chat-btn svg {
      width: 28px;
      height: 28px;
      color: #ffffff;
      display: block;
      flex: 0 0 auto;
    }

    #andi-chat-box {
      position: fixed;
      bottom: 96px;
      right: 24px;
      z-index: 9998;
      width: 380px;
      height: 520px;
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, .12);
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px;
      line-height: 1.4;
      box-shadow: 0 18px 48px rgba(0, 0, 0, .24);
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

    #andi-chat-box .sc-header {
      background: ${primary};
      color: #ffffff;
      padding: 14px 16px;
      min-height: 68px;
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 0 0 auto;
    }

    #andi-chat-box .sc-header-dot {
      width: 12px;
      height: 12px;
      min-width: 12px;
      min-height: 12px;
      border-radius: 50%;
      background: #4ade80;
      box-shadow: 0 0 0 3px rgba(74, 222, 128, .14);
      flex: 0 0 auto;
    }

    #andi-chat-box .sc-header-name {
      font-weight: 700;
      font-size: 16px;
      letter-spacing: .01em;
      flex: 1;
      color: #ffffff;
      line-height: 1.2;
      margin: 0;
      padding: 0;
    }

    #andi-chat-box .sc-header-close {
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      border: none;
      color: rgba(255, 255, 255, .82);
      cursor: pointer;
      font-size: 30px;
      font-weight: 700;
      line-height: 1;
      width: 40px;
      height: 40px;
      min-width: 40px;
      min-height: 40px;
      padding: 0;
      margin: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      box-shadow: none;
      font-family: inherit;
      text-transform: none;
    }

    #andi-chat-box .sc-header-close:hover {
      background: rgba(255, 255, 255, .08);
      color: #ffffff;
    }

    #andi-chat-box .sc-messages {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #ffffff;
      min-height: 0;
    }

    #andi-chat-box .sc-msg {
      max-width: 82%;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    #andi-chat-box .sc-msg.bot {
      align-self: flex-start;
    }

    #andi-chat-box .sc-msg.user {
      align-self: flex-end;
    }

    #andi-chat-box .sc-bubble {
      padding: 10px 13px;
      border-radius: 14px;
      line-height: 1.55;
      font-size: 13px;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: inherit;
      font-weight: 400;
      margin: 0;
    }

    #andi-chat-box .sc-msg.bot .sc-bubble {
      background: #f4f4f2;
      color: #1a1a17;
      border-radius: 4px 14px 14px 14px;
    }

    #andi-chat-box .sc-msg.user .sc-bubble {
      background: ${primary};
      color: #ffffff;
      border-radius: 14px 4px 14px 14px;
    }

    #andi-chat-box .sc-time {
      font-size: 10px;
      color: #9b9b9b;
      line-height: 1.2;
    }

    #andi-chat-box .sc-msg.user .sc-time {
      text-align: right;
    }

    #andi-chat-box .sc-typing {
      display: flex;
      gap: 4px;
      padding: 10px 13px;
      background: #f4f4f2;
      border-radius: 4px 14px 14px 14px;
      width: fit-content;
    }

    #andi-chat-box .sc-typing span {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #9f9f9f;
      animation: sc-dot 1.2s ease-in-out infinite;
    }

    #andi-chat-box .sc-typing span:nth-child(2) {
      animation-delay: .2s;
    }

    #andi-chat-box .sc-typing span:nth-child(3) {
      animation-delay: .4s;
    }

    @keyframes sc-dot {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-5px); }
    }

    #andi-chat-box .sc-input-row {
      border-top: 1px solid rgba(0, 0, 0, .09);
      display: flex;
      align-items: stretch;
      background: #ffffff;
      flex: 0 0 auto;
      min-height: 58px;
    }

    #andi-chat-box .sc-input {
      flex: 1 1 auto;
      padding: 14px;
      border: none;
      outline: none;
      resize: none;
      background: transparent;
      color: #1a1a17;
      font-family: inherit;
      font-size: 13px;
      line-height: 1.4;
      margin: 0;
      box-shadow: none;
      appearance: none;
      -webkit-appearance: none;
    }

    #andi-chat-box .sc-input::placeholder {
      color: #9b9b9b;
      opacity: 1;
    }

    #andi-chat-box .sc-send {
      width: 58px;
      min-width: 58px;
      border: none;
      background: none;
      border-left: 1px solid rgba(0, 0, 0, .09);
      cursor: pointer;
      color: #8e8e8e;
      transition: color .2s ease, background .2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      margin: 0;
      appearance: none;
      -webkit-appearance: none;
      box-shadow: none;
    }

    #andi-chat-box .sc-send:hover {
      color: ${accent};
      background: rgba(0, 0, 0, .025);
    }

    #andi-chat-box .sc-send svg {
      width: 18px;
      height: 18px;
      display: block;
      flex: 0 0 auto;
    }

    #andi-chat-box .sc-branding {
      text-align: center;
      padding: 7px 8px;
      font-size: 10px;
      color: #aaaaaa;
      letter-spacing: .02em;
      border-top: 1px solid rgba(0, 0, 0, .05);
      background: #fafafa;
      line-height: 1.3;
      flex: 0 0 auto;
    }

    #andi-chat-box .sc-branding a {
      color: inherit;
      text-decoration: underline;
    }

    #andi-chat-box a {
      word-break: break-word;
    }

    @media (max-width: 640px) {
      #andi-chat-box {
        right: 12px;
        bottom: 84px;
        width: calc(100vw - 24px);
        max-width: 380px;
        height: 72vh;
      }

      #andi-chat-btn {
        right: 16px;
        bottom: 16px;
        width: 60px;
        height: 60px;
      }
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'andi-chat-btn';
  btn.title = `Chat con ${botName}`;
  btn.setAttribute('aria-label', `Abrir chat con ${botName}`);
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
      <button class="sc-header-close" id="sc-close" aria-label="Cerrar chat">×</button>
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
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8">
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

  let leadData = {
    name: '',
    email: '',
    phone: '',
    requestedCall: false,
  };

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

  function updateLeadData(text) {
    const emailFound = extractEmail(text);
    const phoneFound = extractPhone(text);
    const nameFound = extractName(text);

    if (emailFound) leadData.email = emailFound;
    if (phoneFound) leadData.phone = phoneFound;
    if (nameFound) leadData.name = nameFound;
    if (detectCallRequest(text)) leadData.requestedCall = true;
  }

  function shouldCaptureLead(text) {
    return (
      detectCallRequest(text)
      || !!extractPhone(text)
      || !!extractEmail(text)
      || /proforma|propuesta|cotizaci[oó]n|quote/i.test(text || '')
    );
  }

  function getLastClientSummary() {
    const lastClient = [...history]
      .reverse()
      .find((m) => m.role === 'user' && !isOpsMessage(m.content));

    return lastClient?.content || '';
  }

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
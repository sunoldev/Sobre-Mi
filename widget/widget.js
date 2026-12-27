(function () {
  "use strict";

  const script = document.currentScript;
  const options = script.dataset;
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const apiUrl = (isLocal && options.localApiUrl) || options.apiUrl || "/";
  const assistantName = options.assistantName || "Four Box AI";
  const greeting = options.greeting || "¡Hola! Soy el asistente virtual de Four Box. ¿En qué puedo ayudarte?";
  const messageLimit = 4000;
  const historyLimit = 12;

  if (document.getElementById("fourbox-ai-root")) return;

  const root = document.createElement("div");
  root.id = "fourbox-ai-root";
  root.innerHTML = `
    <button class="fbai-launcher" type="button" aria-label="Abrir asistente" aria-expanded="false" aria-controls="fbai-panel">
      <span class="fbai-launcher-icon" aria-hidden="true">✦</span>
      <span class="fbai-launcher-label">¿Hablamos?</span>
    </button>
    <section id="fbai-panel" class="fbai-panel" aria-label="${escapeHtml(assistantName)}" hidden>
      <header class="fbai-header">
        <div class="fbai-brand-mark" aria-hidden="true">✦</div>
        <div class="fbai-heading"><strong>${escapeHtml(assistantName)}</strong><span><i></i> Asistente virtual</span></div>
        <button class="fbai-close" type="button" aria-label="Cerrar chat">×</button>
      </header>
      <div class="fbai-messages" role="log" aria-live="polite"></div>
      <form class="fbai-form">
        <label class="fbai-sr-only" for="fbai-input">Escribe tu mensaje</label>
        <input id="fbai-input" name="message" maxlength="${messageLimit}" autocomplete="off" placeholder="Escribe tu pregunta…" required>
        <button type="submit" aria-label="Enviar mensaje">➤</button>
      </form>
      <div class="fbai-footnote">La IA puede cometer errores. Verifica los detalles importantes.</div>
    </section>`;
  document.body.appendChild(root);

  const launcher = root.querySelector(".fbai-launcher");
  const panel = root.querySelector(".fbai-panel");
  const closeButton = root.querySelector(".fbai-close");
  const form = root.querySelector(".fbai-form");
  const input = root.querySelector("#fbai-input");
  const sendButton = form.querySelector("button");
  const messages = root.querySelector(".fbai-messages");
  const history = [];
  let waiting = false;

  if (options.accent) root.style.setProperty("--fbai-accent", options.accent);
  if (options.violet) root.style.setProperty("--fbai-violet", options.violet);
  addMessage(greeting, "bot");

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    launcher.classList.add("fbai-hidden");
    (waiting ? closeButton : input).focus();
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.classList.remove("fbai-hidden");
    launcher.focus();
  }

  function addMessage(text, kind) {
    const element = document.createElement("div");
    element.className = `fbai-message ${kind === "user" ? "fbai-user" : "fbai-bot"}`;
    element.textContent = text;
    messages.appendChild(element);
    messages.scrollTop = messages.scrollHeight;
    return element;
  }

  async function sendMessage(message) {
    if (waiting) return;
    waiting = true;
    addMessage(message, "user");
    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;
    const typing = addMessage("Escribiendo…", "bot");
    typing.classList.add("fbai-typing");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);

    try {
      const endpoint = new URL(`${apiUrl.replace(/\/+$/, "")}/api/v1/chat`, location.href);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      typing.remove();
      if (!response.ok) {
        addMessage(typeof data?.detail === "string" ? data.detail : "No se pudo obtener una respuesta. Inténtalo de nuevo.", "bot");
        input.value = message;
        return;
      }
      const reply = typeof data?.reply === "string" ? data.reply.trim() : "";
      if (!reply) {
        addMessage("El asistente devolvió una respuesta no válida. Inténtalo de nuevo.", "bot");
        input.value = message;
        return;
      }
      addMessage(reply, "bot");
      history.push({ role: "user", content: message }, { role: "assistant", content: reply.slice(0, messageLimit) });
      if (history.length > historyLimit) history.splice(0, history.length - historyLimit);
    } catch (error) {
      typing.remove();
      addMessage(error.name === "AbortError"
        ? "El asistente tardó demasiado. Inténtalo de nuevo."
        : "No pudimos conectar con el asistente. Inténtalo de nuevo.", "bot");
      input.value = message;
    } finally {
      clearTimeout(timeout);
      waiting = false;
      input.disabled = false;
      sendButton.disabled = false;
      if (!panel.hidden && document.activeElement === document.body) input.focus();
    }
  }

  launcher.addEventListener("click", openPanel);
  closeButton.addEventListener("click", closePanel);
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.stopPropagation();
      closePanel();
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (message) sendMessage(message);
  });

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = new URL("widget.css", script.src).href;
  document.head.appendChild(style);

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }
})();

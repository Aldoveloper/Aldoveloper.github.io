const chat = document.querySelector("#chat");
const openChat = document.querySelector("#open-chat");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const sendButton = chatForm.querySelector('button[type="submit"]');
const chatMessages = document.querySelector("#chat-messages");

function addMessage(speaker, text, isQuestion = false) {
  const message = document.createElement("p");
  const label = document.createElement("strong");
  label.textContent = speaker + " ";
  message.append(label, document.createTextNode(text));
  message.classList.toggle("question", isQuestion);
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
}

openChat.hidden = false;
openChat.addEventListener("click", () => chat.showModal());

for (const preset of chat.querySelectorAll("[data-answer]")) {
  preset.addEventListener("click", () => {
    addMessage("Tú", preset.textContent, true);
    addMessage("Aldo AI", preset.dataset.answer);
  });
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question || sendButton.disabled) return;

  addMessage("Tú", question, true);
  const pending = addMessage("Aldo AI", "Consultando…");
  chatInput.value = "";
  sendButton.disabled = true;

  try {
    const response = await fetch(
      "https://ai-agent-backend-production-7919.up.railway.app/api/chat",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw new Error("La API devolvió HTTP " + response.status);
    const { reply } = await response.json();
    addMessage("Aldo AI", typeof reply === "string" && reply.trim() ? reply : "No obtuve una respuesta. Prueba con otra pregunta.");
  } catch {
    addMessage("Aldo AI", "El asistente no está disponible en este momento. Puedes usar las preguntas sugeridas o contactar a Aldo por correo.");
  } finally {
    pending.remove();
    sendButton.disabled = false;
    if (chat.open && document.activeElement === document.body) chatInput.focus();
  }
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      // Leave content that is already visible or receiving focus in place.
      if (entry.boundingClientRect.top > window.innerHeight * 0.65 &&
          !entry.target.contains(document.activeElement)) {
        entry.target.classList.add("is-entering");
      }
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -24px 0px" });

  document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));
}

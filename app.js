const form = document.getElementById("chatForm");
const promptBox = document.getElementById("prompt");
const chat = document.getElementById("chat");
const sendBtn = document.getElementById("sendBtn");

// Keep recent messages in this browser tab so Zain AI can follow the conversation.
const history = [];

function addMessage(text, who) {
  const bubble = document.createElement("div");
  bubble.className = `msg ${who}`;
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = who === "user" ? "YOU" : "ZAIN AI";
  const content = document.createElement("span");
  content.textContent = text;
  bubble.append(tag, content);
  chat.appendChild(bubble);
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

async function sendMessage() {
  const message = promptBox.value.trim();
  if (!message || sendBtn.disabled) return;

  addMessage(message, "user");
  history.push({ role: "user", content: message });
  promptBox.value = "";
  sendBtn.disabled = true;
  sendBtn.textContent = "THINKING…";
  const loading = addMessage("Thinking…", "ai");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-16) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The AI request failed.");
    const answer = data.reply || "I couldn't create a response. Please try again.";
    loading.querySelector("span:last-child").textContent = answer;
    history.push({ role: "assistant", content: answer });
  } catch (error) {
    loading.querySelector("span:last-child").textContent =
      `Connection error: ${error.message}. Check that the server is running and your API key is configured.`;
    history.pop(); // Remove the unanswered user message from conversation history.
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "SEND ↗";
    promptBox.focus();
    chat.scrollTop = chat.scrollHeight;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage();
});

promptBox.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

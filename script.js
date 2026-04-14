const messagesContainer = document.getElementById("messages");
const userInput         = document.getElementById("user-input");
const sendBtn           = document.getElementById("send-btn");
const resetBtn          = document.getElementById("reset-btn");

const API_KEY = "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";
const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";
// PROMPT DEV
const SYSTEM_PROMPT = "Tu es un assistant IA serviable et bienveillant. Réponds toujours en français, de manière claire et concise. Si l'utilisateur te pose une question en anglais, réponds en anglais.";

let conversationHistory = [];

function addMessage(role, text) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", role);

    const bubble = document.createElement("div");
    bubble.classList.add("message-bubble");
    bubble.textContent = text;

    messageDiv.appendChild(bubble);
    messagesContainer.appendChild(messageDiv);

    return messageDiv;
}

async function sendMessage(){
    const text = userInput.value.trim();

    if (!text) return;
    userInput.value = "";
    sendBtn.disabled = true;
    userInput.disabled = true;

    addMessage("user", text); // print

    conversationHistory.push({
        role: "user",
        content: text
    });

    const loadingEl = showLoading();

    // setTimeout(() => {
    //     loadingElement.remove();
    //     addMessage("bot", "Je ne sais pas...");
    // }, 1000);

    try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`
          },
          body: JSON.stringify({
            model: MODEL,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...conversationHistory
            ]
          })
        });

        if (!response.ok) {
          const err = await response.json();
          // console.log(err);
          throw new Error(err.error?.message || `Erreur HTTP ${response.status}`);
        }

        const data = await response.json();

        const replyText = data.choices[0].message.content;

        loadingEl.remove();

        addMessage("bot", replyText);

        conversationHistory.push({
          role: "assistant",
          content: replyText
        });

      }catch(error){
        loadingEl.remove();
        addMessage("bot", `❌ Erreur : ${error.message}. Vérifiez votre clé API et votre connexion.`);
        console.error("Erreur API :", error);
      }finally {
        // console.log(conversationHistory);
        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();
      }
}

function showLoading() {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", "bot", "loading");

    const bubble = document.createElement("div");
    bubble.classList.add("message-bubble");
    bubble.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';

    messageDiv.appendChild(bubble);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    return messageDiv;
}

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});
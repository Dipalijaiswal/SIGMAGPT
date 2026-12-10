const form = document.querySelector("#chat-form");
const input = document.querySelector("#prompt");
const messages = document.querySelector("#messages");
const button = form.querySelector("button");
const apiUrl = `${window.SIGMAGPT_API_URL}/api/chat`;

function addMessage(text, className) {
    const message = document.createElement("article");
    message.className = `message ${className}`;
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const prompt = input.value.trim();
    if (!prompt) return;

    addMessage(prompt, "user");
    input.value = "";
    button.disabled = true;
    addMessage("Thinking...", "assistant");

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt }),
        });
        const data = await response.json();

        messages.lastElementChild.remove();
        if (!response.ok) {
            throw new Error(data.error || "Request failed.");
        }
        addMessage(data.text, "assistant");
    } catch (error) {
        messages.lastElementChild.remove();
        addMessage(error.message, "error");
    } finally {
        button.disabled = false;
        input.focus();
    }
});

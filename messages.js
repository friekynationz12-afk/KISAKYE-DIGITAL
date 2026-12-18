
/* =====================================
   KISAKYE MARKETPLACE - MESSAGING CENTRE
===================================== */

let activeConversationId = null;

function getMessagesData() {
    return JSON.parse(
        localStorage.getItem("kisakyeMessages") || "[]"
    );
}

function saveMessagesData(data) {
    localStorage.setItem(
        "kisakyeMessages",
        JSON.stringify(data)
    );
}

function createConversation() {
    const buyer = prompt("Enter buyer's name:");
    if (!buyer || !buyer.trim()) return;

    const seller = prompt("Enter seller's name:");
    if (!seller || !seller.trim()) return;

    const product = prompt("Enter product name:");
    if (!product || !product.trim()) return;

    const conversations = getMessagesData();

    const conversation = {
        id: "CHAT-" + Date.now(),
        buyer: buyer.trim(),
        seller: seller.trim(),
        product: product.trim(),
        messages: [],
        createdAt: new Date().toISOString()
    };

    conversations.unshift(conversation);
    saveMessagesData(conversations);

    activeConversationId = conversation.id;

    renderConversations();
    openConversation(conversation.id);
}

function renderConversations() {
    const container = document.getElementById("conversationList");
    const searchInput = document.getElementById("conversationSearch");

    if (!container) return;

    const search = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const conversations = getMessagesData().filter(chat =>
        (chat.buyer + " " + chat.seller + " " + chat.product)
            .toLowerCase()
            .includes(search)
    );

    container.innerHTML = "";

    if (conversations.length === 0) {
        container.textContent = "No conversations found.";
        return;
    }

    conversations.forEach(chat => {
        const item = document.createElement("div");
        item.className = "conversation-item";

        if (chat.id === activeConversationId) {
            item.classList.add("active");
        }

        const title = document.createElement("strong");
        title.textContent = chat.product;

        const details = document.createElement("p");
        details.textContent =
            chat.buyer + " ↔ " + chat.seller;

        const preview = document.createElement("small");
        const lastMessage = chat.messages[chat.messages.length - 1];

        preview.textContent = lastMessage
            ? lastMessage.text
            : "No messages yet.";

        item.append(title, details, preview);

        item.onclick = () => openConversation(chat.id);

        container.appendChild(item);
    });
}

function openConversation(conversationId) {
    const conversations = getMessagesData();

    const chat = conversations.find(
        item => item.id === conversationId
    );

    if (!chat) return;

    activeConversationId = conversationId;

    document.getElementById("chatTitle").textContent =
        chat.product;

    document.getElementById("chatSubtitle").textContent =
        chat.buyer + " ↔ " + chat.seller;

    document.getElementById("messageInput").disabled = false;
    document.getElementById("sendMessageButton").disabled = false;

    renderMessages();
    renderConversations();
}

function renderMessages() {
    const container = document.getElementById("messageList");

    if (!container || !activeConversationId) return;

    const conversations = getMessagesData();

    const chat = conversations.find(
        item => item.id === activeConversationId
    );

    if (!chat) return;

    container.innerHTML = "";

    if (chat.messages.length === 0) {
        container.textContent = "No messages yet. Start the conversation!";
        return;
    }

    chat.messages.forEach(message => {
        const bubble = document.createElement("div");

        bubble.className =
            "message " +
            (message.sender === "Buyer" ? "sent" : "received");

        const sender = document.createElement("strong");
        sender.textContent = message.sender;

        const content = document.createElement("p");
        content.textContent = message.text;

        const time = document.createElement("small");
        time.textContent =
            new Date(message.time).toLocaleString();

        bubble.append(sender, content, time);

        container.appendChild(bubble);
    });

    container.scrollTop = container.scrollHeight;
}

function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (!text || !activeConversationId) return;

    const conversations = getMessagesData();

    const chat = conversations.find(
        item => item.id === activeConversationId
    );

    if (!chat) return;

    chat.messages.push({
        sender: "Buyer",
        text: text,
        time: new Date().toISOString()
    });

    saveMessagesData(conversations);

    input.value = "";

    renderMessages();
    renderConversations();
}

document.addEventListener("DOMContentLoaded", function() {
    renderConversations();

    document.getElementById("messageForm")
        .addEventListener("submit", sendMessage);

    document.getElementById("conversationSearch")
        .addEventListener("input", renderConversations);

    const createButton = document.createElement("button");

    createButton.textContent = "+ New Conversation";
    createButton.className = "live-btn";
    createButton.type = "button";
    createButton.onclick = createConversation;

    document.querySelector(".inbox").appendChild(createButton);
});

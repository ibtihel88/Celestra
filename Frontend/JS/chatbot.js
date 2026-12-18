/**
 * CELESTRA — Chatbot Logic
 * Handles interaction with the backend Chatbot API and UI rendering.
 */

document.addEventListener('DOMContentLoaded', () => {
    const chatBtn = document.getElementById('floatingChatBtn');
    const chatWindow = document.getElementById('chatbot-window');
    const chatInput = document.getElementById('chat-user-input');
    const chatMessages = document.getElementById('chat-messages');

    let history = [];
    let memory = {};
    let isFirstOpen = true;

    // --- Toggle Chat Window ---
    chatBtn.addEventListener('click', () => {
        chatWindow.classList.toggle('chat-hidden');
        if (!chatWindow.classList.contains('chat-hidden')) {
            chatInput.focus();
            if (isFirstOpen) {
                showGreeting();
                isFirstOpen = false;
            }
        }
    });

    // --- Handle User Input ---
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatInput.value.trim()) {
            const message = chatInput.value.trim();
            handleUserMessage(message);
            chatInput.value = '';
        }
    });

    /**
     * Initial Greeting
     */
    function showGreeting() {
        const greeting = "Hello! I'm your Celestra Assistant. How can I help you today? I can suggest furniture styles, help with orders, or answer site questions.";
        renderMessage(greeting, 'bot');

        const initialActions = [
            { label: "Show me different styles", query: "Show me the different furniture styles you have" },
            { label: "Delivery information", query: "Tell me about delivery" },
            { label: "Track my order", query: "How do I track my order?" }
        ];
        renderActions(initialActions);
    }

    /**
     * Main Function: Handle User Message
     */
    async function handleUserMessage(message) {
        renderMessage(message, 'user');
        const typingId = showTypingIndicator();

        try {
            const pageContext = {
                url: window.location.href,
                title: document.title,
                pathname: window.location.pathname
            };

            const response = await ChatbotAPI.send(message, history, pageContext, memory);
            removeTypingIndicator(typingId);

            if (response) {
                // Update history and memory
                history.push({ role: 'user', content: message });
                history.push({ role: 'assistant', content: response.bot_reply });
                if (history.length > 20) history = history.slice(-20);
                memory = response.memory || memory;

                // Process and Render Response
                renderBotResponse(response);
            } else {
                renderMessage("I'm sorry, I'm having trouble connecting right now.", 'bot');
            }
        } catch (error) {
            console.error("Chatbot Error:", error);
            removeTypingIndicator(typingId);
            renderMessage("Something went wrong. Please check your connection.", 'bot');
        }
    }

    /**
     * Logic for rendering Bot Response Components
     */
    function renderBotResponse(data) {
        const reply = data.bot_reply || "";

        // 1. Clean the text (Remove Direct Answer prefix)
        let cleanReply = reply;
        if (reply.includes('Direct Answer:')) {
            cleanReply = reply.split('Direct Answer:')[1].split('Key Options:')[0].trim();
        }

        // 2. Render text message
        renderMessage(cleanReply, 'bot');

        // 3. Render Actions (Buttons for styles or collections)
        if (data.actions && data.actions.length > 0) {
            renderActions(data.actions);
        }

        // 4. Render Product Cards (if applicable)
        if (data.products && data.products.length > 0) {
            renderProducts(data.products);
        }

        // 5. Render Citations (if any)
        if (data.citations && data.citations.length > 0) {
            renderCitations(data.citations);
        }

        scrollToBottom();
    }

    /**
     * UI Helper: Render Text Bubbles
     */
    function renderMessage(text, type) {
        if (!text) return;
        const group = document.createElement('div');
        group.className = `msg-group ${type}`;

        const label = document.createElement('span');
        label.className = 'msg-label';
        label.textContent = type === 'bot' ? 'Support Bot' : 'You';

        const bubble = document.createElement('div');
        bubble.className = `msg-bubble ${type}-bubble`;
        bubble.textContent = text;

        group.appendChild(label);
        group.appendChild(bubble);
        chatMessages.appendChild(group);
        scrollToBottom();
    }

    /**
     * UI Helper: Render Product Cards
     */
    function renderProducts(products) {
        const container = document.createElement('div');
        container.className = 'chat-products';

        products.forEach(p => {
            const card = document.createElement('div');
            card.className = 'chat-product-card';
            card.innerHTML = `
                <div style="display: flex; gap: 10px; align-items: center;">
                    <img src="${p.image_url}" alt="${p.name}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;">
                    <div>
                        <div style="font-weight: 700; font-size: 13px;">${p.name}</div>
                        <div style="font-size: 12px; color: #7c6b60;">${p.base_price} DA</div>
                    </div>
                </div>
            `;
            card.onclick = () => { window.location.href = `product-details.html?id=${p.id}`; };
            container.appendChild(card);
        });

        chatMessages.appendChild(container);
    }

    /**
     * UI Helper: Render Buttons (Actions)
     */
    function renderActions(actions) {
        const container = document.createElement('div');
        container.className = 'chat-actions';

        actions.forEach(act => {
            const btn = document.createElement('button');
            btn.className = 'chat-action-btn';
            btn.textContent = act.label;

            btn.addEventListener('click', () => {
                if (act.query) {
                    handleUserMessage(act.query);
                } else if (act.link) {
                    window.location.href = act.link;
                } else if (act.url) {
                    window.location.href = act.url;
                }
            });
            container.appendChild(btn);
        });

        chatMessages.appendChild(container);
        scrollToBottom();
    }

    /**
     * UI Helper: Render Citation Chips
     */
    function renderCitations(citations) {
        const container = document.createElement('div');
        container.className = 'chat-citations';
        [...new Set(citations)].forEach(cite => {
            const chip = document.createElement('a');
            chip.className = 'chat-citation-chip';
            chip.href = cite;
            chip.textContent = cite.replace('.html', '').replace('-', ' ');
            container.appendChild(chip);
        });
        chatMessages.appendChild(container);
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const group = document.createElement('div');
        group.className = 'msg-group bot typing-indicator';
        group.id = id;
        group.innerHTML = `
            <span class="msg-label">Support Bot</span>
            <div class="msg-bubble bot-bubble">
                <div class="typing-dots"><span></span><span></span><span></span></div>
            </div>
        `;
        chatMessages.appendChild(group);
        scrollToBottom();
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});
// public/chat.js
import { socket } from "./socket.js";
import { players, myIdRef, chatMessages } from "./state.js";
import { roundRect } from "./render/shapes.js";

export let isTyping = false; // глобальный флаг, чтобы блокировать движение при печати

// Создаём поле ввода (скрытое по умолчанию)
const chatInput = document.createElement("input");
chatInput.id = "chatInput";
chatInput.maxLength = 20;
chatInput.placeholder = "Введите сообщение...";
chatInput.style.display = "none";
document.body.appendChild(chatInput);

// Ограничиваем ввод только латиницей, цифрами и пробелами
// chatInput.addEventListener("input", () => {
//     chatInput.value = chatInput.value.replace(/[^A-Za-zА-Яа-я0-9 ]/g, "");
// });

// Обработка клавиш
document.addEventListener("keydown", (e) => {
    if (!players[myIdRef.id]) return; // игрок ещё не на поле

    if (e.code === "Enter") {
        if (!isTyping) {
            // === открыть чат ===
            isTyping = true;
            chatInput.style.display = "block";
            chatInput.value = "";
            chatInput.focus();
        } else {
            // === отправить сообщение ===
            const msg = chatInput.value.trim();
            if (msg.length > 0) {
                socket.emit("chatMessage", { text: msg });
            }
            chatInput.style.display = "none";
            isTyping = false;
        }
    }
});

// Получение сообщений от сервера
socket.on("chatMessage", ({ id, text }) => {
    if (players[id]) {
        chatMessages[id] = {
            text,
            until: performance.now() + 2000 // сообщение держится 2 сек
        };
    }
});

// Функция для рендера чата над игроком
export function drawChat(ctx, p, camX, camY, id) {
    const msg = chatMessages[id];
    if (msg && performance.now() < msg.until) {
        const text = msg.text;
        const x = p.x - camX;
        const y = p.y - camY - 70;

        ctx.save();

        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const textWidth = ctx.measureText(text).width;
        const paddingX = 10;
        const paddingY = 6;
        const boxWidth = textWidth + paddingX * 2;
        const boxHeight = 28;
        const radius = 10; // радиус скругления углов

        // фон (полупрозрачный, со скруглёнными углами)
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        roundRect(ctx, x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight, radius);
        ctx.fill();

        // текст
        ctx.fillStyle = "white";
        ctx.fillText(text, x, y);

        ctx.restore();
    }
}

export function closeChat() {
    chatInput.style.display = "none";
    isTyping = false;
    chatInput.value = "";
}
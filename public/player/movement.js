import { radius, fieldWidth, fieldHeight, speed } from "../config.js";
import { players, myIdRef, keys } from "../state.js";
import { sendPlayerMove, sendDamage } from "../network.js";
import { isTyping } from "../chat.js"; // ⚡ импортируем флаг

export function updateMovement() {
    if (!players[myIdRef.id]) return;

    const clanMenu = document.getElementById("clanMenu");
    if (clanMenu && clanMenu.style.display === "block") {
        return; // движение не выполняем
    }

    // 🚫 блокируем движение, если игрок печатает
    if (isTyping) return;

    let moved = false;
    let currentSpeed = speed;

    // Если у игрока есть яблоко — замедляем в 2 раза
    if (players[myIdRef.id].hasApple) {
        currentSpeed /= 2;
    }

    if (keys["KeyW"]) { players[myIdRef.id].y -= currentSpeed; moved = true; }
    if (keys["KeyS"]) { players[myIdRef.id].y += currentSpeed; moved = true; }
    if (keys["KeyA"]) { players[myIdRef.id].x -= currentSpeed; moved = true; }
    if (keys["KeyD"]) { players[myIdRef.id].x += currentSpeed; moved = true; }

    // Ограничение по границам карты
    players[myIdRef.id].x = Math.max(radius, Math.min(fieldWidth - radius, players[myIdRef.id].x));
    players[myIdRef.id].y = Math.max(radius, Math.min(fieldHeight - radius, players[myIdRef.id].y));

    // Проверка столкновений (оставляем без изменений)
    for (let id in players) {
        if (id === myIdRef.id) continue;
        const other = players[id];

        const dx = players[myIdRef.id].x - other.x;
        const dy = players[myIdRef.id].y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < radius * 2 && dist > 0) {
            const overlap = radius * 2 - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            players[myIdRef.id].x += nx * overlap / 2;
            players[myIdRef.id].y += ny * overlap / 2;

            other.x -= nx * overlap / 2;
            other.y -= ny * overlap / 2;

            other.x = Math.max(radius, Math.min(fieldWidth - radius, other.x));
            other.y = Math.max(radius, Math.min(fieldHeight - radius, other.y));
        }
    }

    if (moved) {
        sendPlayerMove(players[myIdRef.id].x, players[myIdRef.id].y);
    }

    // Тест урона кнопкой H
    if (keys["KeyH"]) {
        sendDamage(10);
        keys["KeyH"] = false;
    }
}

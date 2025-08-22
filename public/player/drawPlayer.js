// player/drawPlayer.js
import { radius } from "../config.js";
import { roundRect } from "../render/shapes.js";
import { drawChat } from "../chat.js";
import { myIdRef } from "../state.js";

/**
 * Отрисовка одного игрока
 * @param {CanvasRenderingContext2D} ctx - контекст canvas
 * @param {Object} p - объект игрока
 * @param {number} camX - смещение камеры по X
 * @param {number} camY - смещение камеры по Y
 * @param {string} id - id игрока
 */
export function drawPlayer(ctx, p, camX, camY, id) {
    const handRadius = radius * 0.5;
    const handDistance = radius + 8;
    const angle = p.angle || 0;
    const handOffset = Math.PI / 4;

    ctx.lineWidth = 2;

    // === Левая рука ===
    const leftHandX = (p.x - camX) + Math.cos(angle - handOffset) * handDistance;
    const leftHandY = (p.y - camY) + Math.sin(angle - handOffset) * handDistance;
    ctx.beginPath();
    ctx.arc(leftHandX, leftHandY, handRadius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.stroke();

    // === Правая рука ===
    const rightHandX = (p.x - camX) + Math.cos(angle + handOffset) * handDistance;
    const rightHandY = (p.y - camY) + Math.sin(angle + handOffset) * handDistance;
    ctx.beginPath();
    ctx.arc(rightHandX, rightHandY, handRadius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.stroke();

    // === Яблоко в руках ===
    if (p.hasApple) {
        const appleX = (leftHandX + rightHandX) / 2;
        const appleY = (leftHandY + rightHandY) / 2;

        ctx.save();
        ctx.translate(appleX, appleY);
        ctx.rotate(angle);

        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(7, 0, handRadius * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = "red";
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(13, -handRadius * 0.5, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "green";
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // === Тело игрока ===
    ctx.beginPath();
    ctx.arc(p.x - camX, p.y - camY, radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.stroke();

    // === Ник игрока + клан ===
if (p.nickname) {
    let displayName = p.nickname;
    if (p.clan) {
        displayName = `[${p.clan}] ${displayName}`;
    }

    ctx.font = "bold 16px Arial";
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;

    // рисуем ник + клан
    ctx.strokeText(displayName, p.x - camX, p.y - camY - radius - 15);
    ctx.fillText(displayName, p.x - camX, p.y - camY - radius - 15);

    // === Корона слева от клана ===
    if (p.isLeader && p.clan) {
        const clanWidth = ctx.measureText(`[${p.clan}]`).width;
        const crownOffset = clanWidth / 2 + 50; // 14 — запас от текста
        ctx.font = "16px Arial";
        ctx.fillText("👑", p.x - camX - crownOffset, p.y - camY - radius - 15);
    }
}

    // === Сообщение чата (если есть) ===
    drawChat(ctx, p, camX, camY, id);

    // === Полоска здоровья ===
    const barWidth = 50;
    const barHeight = 6;
    const barX = (p.x - camX) - barWidth / 2;
    const barY = (p.y - camY) - radius + 65;
    const r = barHeight / 2;

    // фон (черное = недостающее здоровье)
    ctx.fillStyle = "black";
    roundRect(ctx, barX, barY, barWidth, barHeight, r);
    ctx.fill();

    if (id === myIdRef.id) {
        // для себя: зелёное здоровье
        ctx.fillStyle = "green";
        roundRect(ctx, barX, barY, (p.health / 100) * barWidth, barHeight, r);
        ctx.fill();
    } else {
        // для других: красное здоровье
        ctx.fillStyle = "red";
        roundRect(ctx, barX, barY, (p.health / 100) * barWidth, barHeight, r);
        ctx.fill();
    }

    // обводка
    ctx.lineWidth = 1;
    ctx.strokeStyle = "black";
    roundRect(ctx, barX, barY, barWidth, barHeight, r);
    ctx.stroke();
}

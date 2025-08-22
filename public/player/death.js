import { socket } from "../socket.js";
import { players, myIdRef, floatingTexts } from "../state.js";
import { isTyping, closeChat } from "../chat.js";

export let deathAnim = null;

export function initDeath() {
socket.on("playerDied", () => {
    delete players[myIdRef.id];

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        if (floatingTexts[i].playerId === myIdRef.id) {
            floatingTexts.splice(i, 1);
        }
    }

    // ⚡ закрыть чат при смерти
    closeChat();

    deathAnim = { start: performance.now(), duration: 2000 };
});
}

export function drawDeathScreen(ctx, canvas, menu) {
    if (!deathAnim) return;
    const elapsed = performance.now() - deathAnim.start;
    const t = Math.min(1, elapsed / deathAnim.duration);

    const easeT = 1 - Math.pow(1 - t, 3);
    const minScale = 0.5;
    const maxScale = 1.5;
    const scale = minScale + (maxScale - minScale) * easeT;

    ctx.save();

    const barHeight = 150 * scale;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, canvas.height / 2 - barHeight / 2, canvas.width, barHeight);

    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 6;
    ctx.strokeRect(0, canvas.height / 2 - barHeight / 2, canvas.width, barHeight);

    ctx.font = `${100 * scale}px Arial Black`;
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("YOU DIED", canvas.width / 2, canvas.height / 2);

    ctx.restore();

    if (t >= 1) {
        menu.style.display = "block";
        deathAnim = null;
    }
}

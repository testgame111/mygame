// public/render/floatingText.js
import { floatingTexts, players } from "../state.js";

/**
 * Рисует плавающий текст (например, +HP, -урон и т.п.)
 * @param {CanvasRenderingContext2D} ctx - контекст canvas
 * @param {number} camX - смещение камеры по X
 * @param {number} camY - смещение камеры по Y
 */
export function drawFloatingTexts(ctx, camX, camY) {
    // Если идёт анимация смерти — не показываем тексты
    if (window.deathAnim) return;

    const now = performance.now();

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        const elapsed = now - ft.start;
        const t = Math.min(1, Math.max(0, elapsed / ft.duration));

        let baseX = ft.x;
        let baseY = ft.y;

        // Если текст привязан к игроку — обновляем позицию
        if (ft.playerId && players[ft.playerId]) {
            baseX = players[ft.playerId].x;
            baseY = players[ft.playerId].y - 30;
        }

        const screenX = baseX - camX;
        const screenY = (baseY - camY) - ft.rise * t;
        const alpha = 1 - t;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `bold ${ft.size}px Arial`;

        ctx.lineWidth = 3;
        ctx.strokeStyle = "black";
        ctx.strokeText(ft.text, screenX, screenY);

        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, screenX, screenY);
        ctx.restore();

        if (t >= 1) {
            floatingTexts.splice(i, 1);
        }
    }
}
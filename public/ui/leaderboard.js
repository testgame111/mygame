// public/ui/leaderboard.js
import { players } from "../state.js";
import { roundRect } from "../render/shapes.js";

// НОВОЕ: единый расчёт геометрии
export function getLeaderboardLayout(uiScale, canvasWidth) {
    const scale = uiScale;
    const padding = 8 * scale;
    const rowHeight = 26 * scale;
    const colWidth = 220 * scale;
    // количество строк зависит от топ-10
    const rows = Math.min(10, Object.keys(players).length);
    const totalHeight = padding * 2 + 30 * scale + rows * rowHeight;
    const startX = canvasWidth - colWidth - 20 * scale;
    const startY = 20 * scale;
    return { x: startX, y: startY, w: colWidth, h: totalHeight, padding, rowHeight, scale };
}

function formatGold(num) {
    if (num >= 1e9) return (num / 1e9).toFixed(2).slice(0, 5) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2).slice(0, 5) + "M";
    if (num >= 1e3) return (num / 1e3).toFixed(2).slice(0, 5) + "K";
    return num.toString();
}

export function drawLeaderboard(ctx, uiScale) {
    const sorted = Object.values(players).sort((a, b) => b.gold - a.gold).slice(0, 10);
    const layout = getLeaderboardLayout(uiScale, ctx.canvas.width);
    const { x: startX, y: startY, w: colWidth, h: totalHeight, scale } = layout;

    ctx.font = `bold ${18 * scale}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Фон
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, startX, startY, colWidth, totalHeight, 8 * scale);
    ctx.fill();

    // Обводка
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Заголовок
    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.strokeText("Leaderboard", startX + colWidth / 2, startY + 8 * scale + 15 * scale);
    ctx.fillText("Leaderboard", startX + colWidth / 2, startY + 8 * scale + 15 * scale);

    // Список
    ctx.textAlign = "left";
    ctx.font = `${16 * scale}px Arial`;
    const rowHeight = 26 * scale;
    sorted.forEach((p, i) => {
        const rowY = startY + 8 * scale + 30 * scale + i * rowHeight + rowHeight / 2;
        const goldRounded = formatGold(p.gold);
        ctx.strokeText(`${i + 1}. ${p.nickname} — ${goldRounded}`, startX + 8 * scale, rowY);
        ctx.fillText(`${i + 1}. ${p.nickname} — ${goldRounded}`, startX + 8 * scale, rowY);
    });
}

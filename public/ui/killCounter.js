// public/ui/killCounter.js
import { players, myIdRef } from "../state.js";
import { roundRect } from "../render/shapes.js";
import { getLeaderboardLayout } from "./leaderboard.js";

/**
 * Рисует рамку с черепом (счётчик убийств), которая смещается вниз в зависимости от количества игроков в лидерборде
 */
export function drawKillCounter(ctx, uiScale) {
    const me = players[myIdRef.id];
    if (!me) return;

    const scale = uiScale;
    const kills = me.kills ?? 0;

    // === ширина зависит от количества цифр ===
    const paddingX = 8 * scale;
    const paddingY = 6 * scale;
    const iconSize = 20 * scale;

    ctx.font = `bold ${18 * scale}px Arial`;
    const text = String(kills);
    const textWidth = ctx.measureText(text).width;

    const boxWidth = paddingX * 3 + iconSize + textWidth;
    const boxHeight = iconSize + paddingY * 2;

    // === позиция: ниже лидерборда ===
    const lb = getLeaderboardLayout(scale, ctx.canvas.width);
    const x = lb.x + lb.w - boxWidth; // выравниваем по правому краю лидерборда
    const y = lb.y + lb.h + 10 * scale; // прямо под ним

    // === фон ===
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, x, y, boxWidth, boxHeight, 8 * scale);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // === череп ===
    ctx.save();
    ctx.translate(x + paddingX + iconSize / 2, y + boxHeight / 2);
    const r = iconSize / 2;

    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ddd";
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // глазницы
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.2, r * 0.25, 0, Math.PI * 2);
    ctx.arc(+r * 0.35, -r * 0.2, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();

    // кости крест-накрест
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(-r * 1.0, r * 0.9);
    ctx.lineTo(r * 1.0, -r * 0.1);
    ctx.moveTo(-r * 1.0, -r * 0.1);
    ctx.lineTo(r * 1.0, r * 0.9);
    ctx.strokeStyle = "#ddd";
    ctx.stroke();
    ctx.restore();

    // === текст (число убийств) ===
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    const textX = x + paddingX * 2 + iconSize;
    const textY = y + boxHeight / 2;
    ctx.strokeText(text, textX, textY);
    ctx.fillStyle = "white";
    ctx.fillText(text, textX, textY);
}

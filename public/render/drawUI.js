// public/render/drawUI.js
import { players, myIdRef, uiScaleRef, hover } from "../state.js";
import { radius, fieldWidth, fieldHeight } from "../config.js";
import { roundRect } from "./shapes.js";
import { drawLeaderboard } from "../ui/leaderboard.js";
import { drawAppleIcon, drawGoldIcon, drawWoodIcon, drawStoneIcon } from "../ui/resources.js";
import { drawKillCounter } from "../ui/killCounter.js";
import { drawClanButton } from "../ui/clanUI.js";
import { drawClanRequests } from "../ui/clanRequests.js"; // ⚡ добавили

export let centerAppleBox = { x: 0, y: 0, size: 0 };

// ====== Общие боксы ======
function drawResourceBoxRight(ctx, rightOffset, y, iconSize, iconDrawer, text, padding = 6) {
    const boxHeight = Math.max(iconSize, 20) + padding * 2;
    const textWidth = ctx.measureText(text).width;
    const boxWidth = iconSize + 8 + textWidth + padding * 2;
    const x = ctx.canvas.width - rightOffset - boxWidth;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, x, y, boxWidth, boxHeight, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(x + padding + iconSize / 2, y + boxHeight / 2);
    iconDrawer(ctx, iconSize);
    ctx.restore();

    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.strokeText(text, x + padding + iconSize + 8, y + boxHeight / 2);
    ctx.fillText(text, x + padding + iconSize + 8, y + boxHeight / 2);

    return boxHeight;
}

function drawResourceBoxLeft(ctx, leftOffset, y, iconSize, iconDrawer, text, padding = 6) {
    const boxHeight = Math.max(iconSize, 20) + padding * 2;
    const textWidth = ctx.measureText(text).width;
    const boxWidth = iconSize + 8 + textWidth + padding * 2;
    const x = leftOffset;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, x, y, boxWidth, boxHeight, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(x + padding + iconSize / 2, y + boxHeight / 2);
    iconDrawer(ctx, iconSize);
    ctx.restore();

    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.strokeText(text, x + padding + iconSize + 8, y + boxHeight / 2);
    ctx.fillText(text, x + padding + iconSize + 8, y + boxHeight / 2);

    return boxHeight;
}

// ====== Лидерборд ======
function formatGold(num) {
    if (num >= 1e9) return (num / 1e9).toFixed(2).slice(0, 5) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2).slice(0, 5) + "M";
    if (num >= 1e3) return (num / 1e3).toFixed(2).slice(0, 5) + "K";
    return num.toString();
}

// ====== Основной рендер UI ======
export function drawUI(ctx) {
    if (!players[myIdRef.id]) return;

    const me = players[myIdRef.id];
    const scale = uiScaleRef.value;

    const padding = 6 * scale;
    const iconSize = radius * 0.8 * scale;
    const rightOffset = 20 * scale;
    const gap = 10 * scale;

    const foodY = ctx.canvas.height - (Math.max(iconSize, 20 * scale) + padding * 2) - 20 * scale;
    drawResourceBoxRight(ctx, rightOffset, foodY, iconSize, drawAppleIcon, `${me.food}`, padding);

    const woodY = foodY - (Math.max(iconSize, 20 * scale) + padding * 2) - gap;
    drawResourceBoxRight(ctx, rightOffset, woodY, iconSize, drawWoodIcon, `${me.wood}`, padding);

    const stoneY = woodY - (Math.max(iconSize, 20 * scale) + padding * 2) - gap;
    drawResourceBoxRight(ctx, rightOffset, stoneY, iconSize, drawStoneIcon, `${me.stone}`, padding);

    const centerIconSize = radius * 2 * scale;
    const centerBoxSize = centerIconSize + padding * 2;
    const centerBoxX = ctx.canvas.width / 2 - centerBoxSize / 2;
    const centerBoxY = ctx.canvas.height - centerBoxSize - 20 * scale;
    centerAppleBox.x = centerBoxX;
    centerAppleBox.y = centerBoxY;
    centerAppleBox.size = centerBoxSize;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, centerBoxX, centerBoxY, centerBoxSize, centerBoxSize, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(centerBoxX + centerBoxSize / 2, centerBoxY + centerBoxSize / 2);
    drawAppleIcon(ctx, centerIconSize);
    ctx.restore();

    const minimapWidth = 200 * scale;
    const minimapHeight = 200 * scale;
    const minimapX = 20 * scale;
    const minimapY = ctx.canvas.height - minimapHeight - 20 * scale;

    ctx.fillStyle = "rgba(0,0,0,0.4)";
    roundRect(ctx, minimapX, minimapY, minimapWidth, minimapHeight, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const scaleX = minimapWidth / fieldWidth;
    const scaleY = minimapHeight / fieldHeight;
    const meX = minimapX + me.x * scaleX;
    const meY = minimapY + me.y * scaleY;

    ctx.beginPath();
    ctx.arc(meX, meY, 4 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    drawResourceBoxLeft(
        ctx,
        minimapX,
        minimapY - (Math.max(radius * 0.8 * scale, 20 * scale) + padding * 2) - 10 * scale,
        radius * 0.8 * scale,
        drawGoldIcon,
        `${me.gold}`,
        padding
    );

    // Лидерборд рисуем только если меню закрыто
    const menuEl = document.getElementById("menu");
    if (!menuEl || menuEl.style.display === "none") {
        drawLeaderboard(ctx, scale);
        drawKillCounter(ctx, scale);

        // ⚡ заявки на вступление (только если я лидер)
        if (me.isLeader && me.clan) {
            drawClanRequests(ctx, scale, me.clan);
        }
    }

    // === Подсказка о яблоке (если наведено) ===
    if (hover.apple) {
        const infoX = 20 * scale;
        const infoY = 20 * scale;
        const boxWidth = 220 * scale;
        const boxHeight = 80 * scale;

        ctx.save();

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        roundRect(ctx, infoX, infoY, boxWidth, boxHeight, 8 * scale);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "white";
        ctx.font = `${16 * scale}px Arial`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("🍎 Яблоко", infoX + 10 * scale, infoY + 10 * scale);
        ctx.font = `${14 * scale}px Arial`;
        ctx.fillText("Восстанавливает 20 HP", infoX + 10 * scale, infoY + 35 * scale);
        ctx.fillText("Требует 10 еды", infoX + 10 * scale, infoY + 55 * scale);

        ctx.restore();
    }

    drawClanButton(ctx, scale);
}

// public/ui/clanUI.js
import { roundRect } from "../render/shapes.js";
import { getLeaderboardLayout } from "./leaderboard.js";

export let clanButtonBox = { x: 0, y: 0, w: 0, h: 0 };

/**
 * Рисует рамку с 2 человечками рядом с лидербордом
 */
export function drawClanButton(ctx, uiScale) {
    const lb = getLeaderboardLayout(uiScale, ctx.canvas.width);

    const scale = uiScale;
    const size = 36 * scale;

    // === позиция: слева от лидерборда ===
    const x = lb.x - size - 10 * scale; // сдвигаем влево от рамки
    const y = lb.y; // на уровне заголовка

    clanButtonBox = { x, y, w: size, h: size };

    // фон кнопки
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, x, y, size, size, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // человечки (голова + прямоугольное туловище)
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);

    const r = size * 0.18; // радиус головы
    const bodyW = r * 1.4;
    const bodyH = r * 1.6;
    const offsetX = r * 1.2; // расстояние между человечками
    const headY = -r * 0.4; // смещение головы вниз
    const bodyY = headY + r * 0.9; // тело чуть ниже головы

    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;

    // === Левый человечек ===
    ctx.beginPath();
    ctx.arc(-offsetX, headY, r, 0, Math.PI * 2); // голова
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -offsetX - bodyW / 2, bodyY, bodyW, bodyH, 4); // тело
    ctx.fill();
    ctx.stroke();

    // === Правый человечек ===
    ctx.beginPath();
    ctx.arc(offsetX, headY, r, 0, Math.PI * 2); // голова
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, offsetX - bodyW / 2, bodyY, bodyW, bodyH, 4); // тело
    ctx.fill();
    ctx.stroke();

    ctx.restore();
}
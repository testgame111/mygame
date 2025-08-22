// public/render/drawGrid.js
import { gridSize } from "../config.js";

/**
 * Рисует сетку игрового поля
 * @param {CanvasRenderingContext2D} ctx - контекст canvas
 * @param {number} camX - смещение камеры по X
 * @param {number} camY - смещение камеры по Y
 */
export function drawGrid(ctx, camX, camY) {
    ctx.strokeStyle = "#006400";
    ctx.lineWidth = 1;

    let startX = Math.floor(camX / gridSize) * gridSize;
    for (let x = startX; x < camX + ctx.canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x - camX, 0);
        ctx.lineTo(x - camX, ctx.canvas.height);
        ctx.stroke();
    }

    let startY = Math.floor(camY / gridSize) * gridSize;
    for (let y = startY; y < camY + ctx.canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y - camY);
        ctx.lineTo(ctx.canvas.width, y - camY);
        ctx.stroke();
    }
}

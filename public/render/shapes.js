// public/render/shapes.js

/**
 * Рисует скруглённый прямоугольник
 * @param {CanvasRenderingContext2D} ctx - контекст canvas
 * @param {number} x - координата X
 * @param {number} y - координата Y
 * @param {number} width - ширина
 * @param {number} height - высота
 * @param {number} r - радиус скругления
 */
export function roundRect(ctx, x, y, width, height, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

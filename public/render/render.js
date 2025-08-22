import { players, myIdRef } from "../state.js";
import { fieldWidth, fieldHeight } from "../config.js";
import { drawGrid } from "./drawGrid.js";
import { drawFloatingTexts } from "./floatingText.js";
import { drawUI } from "./drawUI.js";
import { drawPlayer } from "../player/drawPlayer.js"; 
import { deathAnim } from "../player/death.js"; 

export function render(ctx) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    let camX, camY;
    if (players[myIdRef.id]) {
        camX = players[myIdRef.id].x - ctx.canvas.width / 2;
        camY = players[myIdRef.id].y - ctx.canvas.height / 2;
    } else {
        camX = fieldWidth / 2 - ctx.canvas.width / 2;
        camY = fieldHeight / 2 - ctx.canvas.height / 2;
    }

    // фон
    ctx.fillStyle = "green";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // сетка
    drawGrid(ctx, camX, camY);

    const menuEl = document.getElementById("menu");

    // ⚡ теперь учитываем анимацию смерти
    if ((!menuEl || menuEl.style.display === "none") && !deathAnim) {
        // границы поля
        ctx.strokeStyle = "black";
        ctx.lineWidth = 5;
        ctx.strokeRect(-camX, -camY, fieldWidth, fieldHeight);

        // игроки
        for (let id in players) {
            drawPlayer(ctx, players[id], camX, camY, id);
        }

        drawFloatingTexts(ctx, camX, camY);
        drawUI(ctx, camX, camY);
    } else {
        // затемняем фон
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
}

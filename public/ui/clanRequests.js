// public/ui/clanRequests.js
import { socket } from "../socket.js";
import { roundRect } from "../render/shapes.js";
import { getLeaderboardLayout } from "./leaderboard.js";

// список активных заявок (видны только лидеру)
let joinRequests = [];

// слушаем новые заявки от сервера
export function setupClanRequests() {
    socket.on("clanJoinRequest", (req) => {
        joinRequests.push(req);
    });

    socket.on("joinRejected", ({ clan }) => {
        // если отклонили, можно вывести уведомление игроку (пока просто в консоль)
        console.log(`Заявка в клан ${clan} отклонена.`);
    });
}

/**
 * Рисует заявки под рамкой клана (видны только лидеру)
 */
export function drawClanRequests(ctx, uiScale, myClan) {
    if (!myClan || joinRequests.length === 0) return;

    const lb = getLeaderboardLayout(uiScale, ctx.canvas.width);
    let x = lb.x - 200 * uiScale; // левее клана
    let y = lb.y + lb.h + 10 * uiScale;

    joinRequests.forEach((r, i) => {
        if (r.clan !== myClan) return; // показываем только заявки в мой клан

        const boxH = 28 * uiScale;
        const boxW = 180 * uiScale;
        const rowY = y + i * (boxH + 5);

        // фон
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        roundRect(ctx, x, rowY, boxW, boxH, 6 * uiScale);
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.font = `${14 * uiScale}px Arial`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillText(r.nickname, x + 8 * uiScale, rowY + boxH / 2);

        // ✅
        ctx.textAlign = "center";
        ctx.fillText("✅", x + boxW - 40 * uiScale, rowY + boxH / 2);

        // ❌
        ctx.fillText("❌", x + boxW - 20 * uiScale, rowY + boxH / 2);

        // сохраняем координаты для обработки клика
        r._bounds = {
            acceptX: x + boxW - 48 * uiScale,
            acceptY: rowY,
            acceptW: 24 * uiScale,
            acceptH: boxH,
            rejectX: x + boxW - 28 * uiScale,
            rejectY: rowY,
            rejectW: 24 * uiScale,
            rejectH: boxH,
        };
    });
}

/**
 * Проверка клика по заявкам (для лидера)
 */
export function handleClanRequestClick(mouseX, mouseY, myClan) {
    for (let i = 0; i < joinRequests.length; i++) {
        const r = joinRequests[i];
        if (r.clan !== myClan || !r._bounds) continue;

        const b = r._bounds;

        // клик по ✅
        if (
            mouseX >= b.acceptX &&
            mouseX <= b.acceptX + b.acceptW &&
            mouseY >= b.acceptY &&
            mouseY <= b.acceptY + b.acceptH
        ) {
            socket.emit("approveJoin", { clan: myClan, id: r.id });
            joinRequests.splice(i, 1);
            return true;
        }

        // клик по ❌
        if (
            mouseX >= b.rejectX &&
            mouseX <= b.rejectX + b.rejectW &&
            mouseY >= b.rejectY &&
            mouseY <= b.rejectY + b.rejectH
        ) {
            socket.emit("rejectJoin", { clan: myClan, id: r.id });
            joinRequests.splice(i, 1);
            return true;
        }
    }
    return false;
}

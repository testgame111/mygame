import { myIdRef, players, keys, mouse, hover } from "./state.js";
import { sendPlayerAngle, sendTakeApple, sendUseApple, sendDropApple, sendDamage } from "./network.js";
import { centerAppleBox } from "./render/drawUI.js";
import { clanButtonBox } from "./ui/clanUI.js";
import { handleClanRequestClick } from "./ui/clanRequests.js"; // ⚡ добавили

let lockAim = false;
let lockedAngle = 0;

// новый флаг для режима урона
let damageIntervalId = null;

export function setupInput(canvas) {
    document.addEventListener("keydown", (e) => {
        keys[e.code] = true;

        if (e.code === "KeyQ") {
            let me = players[myIdRef.id];
            if (me) {
                if (!me.hasApple && me.food >= 10) {
                    sendTakeApple();
                } else if (me.hasApple) {
                    sendDropApple();
                }
            }
        }

        if (e.code === "KeyX") {
            lockAim = !lockAim;
            if (lockAim && players[myIdRef.id]) {
                lockedAngle = players[myIdRef.id].angle ?? 0;
            } else if (!lockAim && players[myIdRef.id]) {
                let angle = Math.atan2(mouse.y - canvas.height / 2, mouse.x - canvas.width / 2);
                players[myIdRef.id].angle = angle;
                sendPlayerAngle(angle);
            }
        }

        // === режим урона клавишей J ===
        if (e.code === "KeyJ") {
            if (damageIntervalId === null) {
                damageIntervalId = setInterval(() => {
                    sendDamage(90);
                }, 1000);
                console.log("Режим урона: ВКЛ");
            } else {
                clearInterval(damageIntervalId);
                damageIntervalId = null;
                console.log("Режим урона: ВЫКЛ");
            }
        }
    });

    document.addEventListener("keyup", (e) => {
        keys[e.code] = false;
    });

    document.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;

        // === Проверка наведения на центральное яблоко ===
        hover.apple =
            e.clientX >= centerAppleBox.x &&
            e.clientX <= centerAppleBox.x + centerAppleBox.size &&
            e.clientY >= centerAppleBox.y &&
            e.clientY <= centerAppleBox.y + centerAppleBox.size;

        // === Управление углом ===
        if (players[myIdRef.id] && !lockAim) {
            let angle = Math.atan2(mouse.y - canvas.height / 2, mouse.x - canvas.width / 2);
            players[myIdRef.id].angle = angle;
            sendPlayerAngle(angle);
        } else if (players[myIdRef.id] && lockAim) {
            players[myIdRef.id].angle = lockedAngle;
            sendPlayerAngle(lockedAngle);
        }
    });

    document.addEventListener("mousedown", (e) => {
        // === Кнопка клана ===
        if (
            e.clientX >= clanButtonBox.x &&
            e.clientX <= clanButtonBox.x + clanButtonBox.w &&
            e.clientY >= clanButtonBox.y &&
            e.clientY <= clanButtonBox.y + clanButtonBox.h
        ) {
            const clanMenu = document.getElementById("clanMenu");
            if (clanMenu) {
                clanMenu.style.display = clanMenu.style.display === "block" ? "none" : "block";
            }
            return; // чтобы не срабатывал остальной код
        }

        // === Клики по заявкам (✅ / ❌) ===
        let me = players[myIdRef.id];
        if (me && me.isLeader && me.clan) {
            if (handleClanRequestClick(e.clientX, e.clientY, me.clan)) {
                return; // если клик был по кнопке заявки, больше ничего не делаем
            }
        }

        // === ЛКМ ===
        if (e.button === 0) {
            if (!me) return;

            // проверка на клик по центральной рамке яблока
            if (
                e.clientX >= centerAppleBox.x &&
                e.clientX <= centerAppleBox.x + centerAppleBox.size &&
                e.clientY >= centerAppleBox.y &&
                e.clientY <= centerAppleBox.y + centerAppleBox.size
            ) {
                if (!me.hasApple && me.food >= 10) {
                    sendTakeApple();
                }
                return; // чтобы не срабатывало лечение
            }

            // клик для лечения, если яблоко в руках
            if (me.hasApple) {
                if (me.health < 100 && me.food >= 10) {
                    sendUseApple();
                }
            }
        }
    });
}

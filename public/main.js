import { render } from "./render/render.js";
import { setupInput } from "./input.js";
import "./network.js";
import { socket } from "./socket.js";
import { updateMovement } from "./player/movement.js";
import { uiScaleRef } from "./state.js";
import { initDeath, drawDeathScreen } from "./player/death.js";
import { setupClanMenu } from "./ui/clanMenu.js";
import { setupClanRequests } from "./ui/clanRequests.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const nicknameInput = document.getElementById("nickname");
const playBtn = document.getElementById("playBtn");
const colorPicker = document.getElementById("colorPicker");

// === Доступные цвета для выбора ===
const availableColors = [
    "brown", "blue", "red", "green", "purple", "yellow",
    "orange", "pink", "cyan", "lime", "black", "white", "#ff8800", "#00ffcc"
];
let selectedColor = "brown"; // цвет по умолчанию

// Отрисовка палитры в меню
availableColors.forEach(color => {
    const div = document.createElement("div");
    div.classList.add("color-option");
    div.style.backgroundColor = color;
    if (color === selectedColor) div.classList.add("selected");
    div.onclick = () => {
        document.querySelectorAll(".color-option").forEach(el => el.classList.remove("selected"));
        div.classList.add("selected");
        selectedColor = color;
    };
    colorPicker.appendChild(div);
});

// === Кнопка Play ===
const colorMenu = document.getElementById("colorMenu");

playBtn.onclick = () => {
    let rawNick = nicknameInput.value.trim();

    let filtered = rawNick.match(/[A-Za-z0-9_@#&*()\-\+=\/]/g);
    let nick = (filtered ? filtered.join("") : "").slice(0, 10);
    if (!nick) nick = "unknown";

    // Отправляем ник и выбранный цвет
    socket.emit("spawnPlayer", { nickname: nick, color: selectedColor });

    // Скрываем оба окна
    menu.style.display = "none";
    colorMenu.style.display = "none";
};

// === Ресайз канвы ===
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// === Масштаб UI (Ctrl + колесо) ===
window.addEventListener(
    "wheel",
    (e) => {
        if (e.ctrlKey) {
            e.preventDefault();
            if (e.deltaY < 0) {
                uiScaleRef.value = Math.min(2, uiScaleRef.value + 0.1);
            } else {
                uiScaleRef.value = Math.max(0.5, uiScaleRef.value - 0.1);
            }
        }
    },
    { passive: false }
);

setupInput(canvas);
setupClanMenu();
setupClanRequests();

// === Инициализация смерти (подписка на socket.on("playerDied")) ===
initDeath();

// === Игровой цикл ===
function gameLoop() {
    updateMovement();

    render(ctx);
    drawDeathScreen(ctx, canvas, menu);

    requestAnimationFrame(gameLoop);
}

gameLoop();

// public/network.js
import { players, myIdRef, addFloatingText, clanList } from "./state.js";
import { socket } from "./socket.js";

// === Обновление здоровья ===
socket.on("playerHealthUpdate", (data) => {
    const prev = players[data.id];
    const prevHealth = prev ? (prev.health ?? 100) : null;

    if (!players[data.id]) {
        players[data.id] = {
            x: 0, y: 0, color: "brown", angle: 0,
            health: data.health, food: 100, gold: 0, wood: 100, stone: 0,
            hasApple: false, nickname: "Player",
            kills: 0,
            clan: null,
            isLeader: false
        };
    } else {
        players[data.id].health = data.health;
    }

    // плавающий зелёный текст лечения (только себе)
    if (data.id === myIdRef.id && prevHealth !== null) {
        const delta = data.health - prevHealth;
        if (delta > 0) {
            const p = players[data.id];
            if (p) {
                addFloatingText({
                    playerId: data.id,
                    x: p.x,
                    y: p.y - 30,
                    text: `+${delta}`,
                    duration: 1500,
                    rise: 45,
                    color: "#003300",
                    size: 20
                });
            }
        }
    }
});

// === Список игроков при подключении ===
socket.on("currentPlayers", (serverPlayers) => {
    Object.assign(players, serverPlayers);
    myIdRef.id = socket.id;
});

// === Новый игрок ===
socket.on("newPlayer", (player) => {
    players[player.id] = {
        x: player.x,
        y: player.y,
        color: player.color,
        angle: player.angle || 0,
        health: player.health || 100,
        food: player.food || 100,
        gold: player.gold || 0,
        wood: player.wood || 100,
        stone: player.stone || 0,
        hasApple: player.hasApple || false,
        nickname: player.nickname || "Player",
        kills: player.kills || 0,
        clan: player.clan || null,
        isLeader: player.isLeader || false
    };
});

// === Обновление ника ===
socket.on("playerNicknameUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].nickname = data.nickname;
    }
});

// === Движение игроков ===
socket.on("playerMoved", (data) => {
    if (players[data.id]) {
        players[data.id].x = data.x;
        players[data.id].y = data.y;
    }
});

// === Поворот игроков ===
socket.on("playerAngleUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].angle = data.angle;
    }
});

// === Обновление здоровья (резервный обработчик) ===
socket.on("playerHealthUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].health = data.health;
    }
});

// === Яблоко ===
socket.on("playerAppleUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].hasApple = data.hasApple;
    }
});

// === Еда ===
socket.on("playerFoodUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].food = data.food;
    }
});

// === Золото ===
socket.on("playerGoldUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].gold = data.gold;
    }
});

// === Дерево ===
socket.on("playerWoodUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].wood = data.wood;
    }
});

// === Камень ===
socket.on("playerStoneUpdate", (data) => {
    if (players[data.id]) {
        players[data.id].stone = data.stone;
    }
});

// === Обновление киллов ===
socket.on("playerKillsUpdate", ({ id, kills }) => {
    if (players[id]) {
        players[id].kills = kills;
    }
});

// === Убийство игрока (для всплывающего текста) ===
socket.on("playerKilled", ({ killerId, victimId }) => {
    if (players[killerId] && players[victimId]) {
        if (killerId === myIdRef.id) {
            const p = players[killerId];
            addFloatingText({
                playerId: killerId,
                x: p.x,
                y: p.y - 30,
                text: `+1 Kill`,
                duration: 1200,
                rise: 40,
                color: "#880000",
                size: 20
            });
        }
    }
});

// === Обновление клана игрока ===
socket.on("playerClanUpdate", ({ id, clan, isLeader }) => {
    if (players[id]) {
        players[id].clan = clan;
        players[id].isLeader = isLeader || false;
    }
});

// === Обновление списка кланов ===
socket.on("clanListUpdate", (list) => {
    clanList.length = 0;
    clanList.push(...list);
});

// === Отключение игрока ===
socket.on("playerDisconnected", (id) => {
    delete players[id];
});

// ========== Отправка событий на сервер ==========
export function sendPlayerMove(x, y) {
    socket.emit("playerMove", { x, y });
}

export function sendPlayerAngle(angle) {
    socket.emit("playerAngle", angle);
}

export function sendDamage(amount) {
    socket.emit("takeDamage", amount);
}

export function sendTakeApple() {
    socket.emit("takeApple");
}

export function sendUseApple() {
    socket.emit("useApple");
}

export function sendDropApple() {
    socket.emit("dropApple");
}

// === Отправка ника ===
export function sendNickname(nickname) {
    socket.emit("setNickname", nickname);
}

// === Работа с кланами ===
export function createClan(name) {
    socket.emit("createClan", { name });
}

export function joinClan(name) {
    socket.emit("joinClan", { name });
}

export function leaveClan() {
    socket.emit("leaveClan");
}

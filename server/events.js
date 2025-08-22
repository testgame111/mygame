// server/events.js
const { players, createPlayer } = require("./players");
const { resolveCollisions } = require("./collisions");

// ⚡ список всех кланов
let clans = new Set();
// ⚡ заявки на вступление { clanName: [ { id, nickname } ] }
let clanRequests = {};

function setupSocketEvents(io, socket) {
    console.log("Новое соединение:", socket.id);

    // === Спавн игрока ===
    socket.on("spawnPlayer", (data) => {
        let nickname = (data.nickname || "").trim();
        let color = data.color || "brown";

        if (!nickname) {
            nickname = "unknown";
        } else {
            let filtered = nickname.match(/[A-Za-z0-9_@#&*()\-\+=\/]/g);
            nickname = (filtered ? filtered.join("") : "").slice(0, 10);
            if (!nickname) nickname = "unknown";
        }

        players[socket.id] = createPlayer(socket.id, nickname, color);

        socket.emit("currentPlayers", players);
        socket.emit("clanListUpdate", Array.from(clans)); 
        socket.broadcast.emit("newPlayer", { id: socket.id, ...players[socket.id] });

        console.log(`Игрок ${socket.id} заспавнился с ником ${nickname}, цвет: ${color}`);
    });

    // === Движение ===
    socket.on("playerMove", (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;

            resolveCollisions();

            io.emit("currentPlayers", players);
        }
    });

    // === Поворот ===
    socket.on("playerAngle", (angle) => {
        if (players[socket.id]) {
            players[socket.id].angle = angle;
            socket.broadcast.emit("playerAngleUpdate", { id: socket.id, angle });
        }
    });

    // === Урон ===
    socket.on("takeDamage", (amount) => {
        if (players[socket.id]) {
            players[socket.id].health = Math.max(0, players[socket.id].health - amount);
            io.emit("playerHealthUpdate", { id: socket.id, health: players[socket.id].health });

            if (players[socket.id].health <= 0) {
                io.to(socket.id).emit("playerDied");
                delete players[socket.id];
                io.emit("playerDisconnected", socket.id);
            }
        }
    });

    // === Яблоки ===
    socket.on("takeApple", () => {
        let p = players[socket.id];
        if (p && !p.hasApple && p.food >= 10) {
            p.hasApple = true;
            io.emit("playerAppleUpdate", { id: socket.id, hasApple: true });
        }
    });

    socket.on("useApple", () => {
        let p = players[socket.id];
        if (p && p.hasApple && p.health < 100 && p.food >= 10) {
            p.health = Math.min(100, p.health + 20);
            p.food -= 10;
            p.hasApple = false;
            io.emit("playerHealthUpdate", { id: socket.id, health: p.health });
            io.emit("playerFoodUpdate", { id: socket.id, food: p.food });
            io.emit("playerAppleUpdate", { id: socket.id, hasApple: false });
        }
    });

    // === Чат ===
socket.on("chatMessage", ({ text }) => {
    if (players[socket.id]) {
        // Пересылаем всем игрокам
        io.emit("chatMessage", { id: socket.id, text });
        console.log(`Сообщение от ${socket.id}: ${text}`);
    }
});


    // === Запрос на вступление в клан ===
    socket.on("requestJoinClan", ({ name }) => {
        const p = players[socket.id];
        if (!p || p.clan) return; // уже в клане нельзя
        if (!clans.has(name)) return; // такого клана нет

        if (!clanRequests[name]) clanRequests[name] = [];
        clanRequests[name].push({ id: socket.id, nickname: p.nickname });

        // находим лидера этого клана
        const leaderId = Object.keys(players).find(
            id => players[id].clan === name && players[id].isLeader
        );
        if (leaderId) {
            io.to(leaderId).emit("clanJoinRequest", { clan: name, id: socket.id, nickname: p.nickname });
        }
    });

    // === Лидер принимает заявку ===
    socket.on("approveJoin", ({ clan, id }) => {
        const leader = players[socket.id];
        if (!leader || !leader.isLeader || leader.clan !== clan) return;

        if (players[id]) {
            players[id].clan = clan;
            players[id].isLeader = false;

            // удаляем из очереди
            if (clanRequests[clan]) {
                clanRequests[clan] = clanRequests[clan].filter(r => r.id !== id);
            }

            io.emit("playerClanUpdate", { id, clan, isLeader: false });
        }
    });

    // === Лидер отклоняет заявку ===
    socket.on("rejectJoin", ({ clan, id }) => {
        const leader = players[socket.id];
        if (!leader || !leader.isLeader || leader.clan !== clan) return;

        if (clanRequests[clan]) {
            clanRequests[clan] = clanRequests[clan].filter(r => r.id !== id);
        }

        io.to(id).emit("joinRejected", { clan });
    });

    // === Создать клан ===
    socket.on("createClan", ({ name }) => {
        const p = players[socket.id];
        if (!p || p.clan) return; // уже в клане нельзя

        clans.add(name);
        p.clan = name;
        p.isLeader = true;

        io.emit("clanListUpdate", Array.from(clans));
        io.emit("playerClanUpdate", { id: socket.id, clan: name, isLeader: true });
    });

    // === Выйти из клана ===
    socket.on("leaveClan", () => {
        const p = players[socket.id];
        if (!p || !p.clan) return;
        const clan = p.clan;

        p.clan = null;
        p.isLeader = false;

        io.emit("playerClanUpdate", { id: socket.id, clan: null, isLeader: false });
    });

    // === Удалить клан ===
    socket.on("deleteClan", () => {
        const p = players[socket.id];
        if (!p || !p.isLeader || !p.clan) return;

        const clan = p.clan;
        clans.delete(clan);
        delete clanRequests[clan];

        // выгоняем всех участников
        for (let id in players) {
            if (players[id].clan === clan) {
                players[id].clan = null;
                players[id].isLeader = false;
                io.emit("playerClanUpdate", { id, clan: null, isLeader: false });
            }
        }

        io.emit("clanListUpdate", Array.from(clans));
    });

    // === Отключение игрока ===
    socket.on("disconnect", () => {
        console.log("Отключился:", socket.id);
        delete players[socket.id];
        io.emit("playerDisconnected", socket.id);
    });
}

module.exports = { setupSocketEvents };

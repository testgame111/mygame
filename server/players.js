const fieldWidth = 2000;
const fieldHeight = 2000;
const radius = 25;

let players = {};

function createPlayer(socketId, nickname, color = "brown") {
    return {
        nickname,
        health: 100,
        food: 100,
        gold: 0,
        wood: 100,
        stone: 100,
        x: Math.random() * (fieldWidth - 2 * radius) + radius,
        y: Math.random() * (fieldHeight - 2 * radius) + radius,
        color,
        angle: 0,
        hasApple: false
    };
}

function findPlayerIdByNickname(nick) {
    for (const id in players) {
        if (players[id].nickname.toLowerCase() === nick.toLowerCase()) {
            return id;
        }
    }
    return null;
}

module.exports = {
    fieldWidth,
    fieldHeight,
    radius,
    players,
    createPlayer,
    findPlayerIdByNickname
};

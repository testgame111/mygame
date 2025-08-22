const readline = require("readline");
const { players, findPlayerIdByNickname } = require("./players");

function setupCommands(io) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.on("line", (input) => {
        const parts = input.trim().split(" ");
        const cmd = parts[0];
        const nickname = parts[1];
        const amount = parseInt(parts[2], 10);

        if (!nickname) return console.log("Укажите ник игрока.");
        const playerId = findPlayerIdByNickname(nickname);
        if (!playerId) return console.log(`Игрок с ником ${nickname} не найден.`);

        if (isNaN(amount)) return console.log("Количество должно быть числом.");

        if (cmd === "/food") {
            players[playerId].food = amount;
            io.emit("playerFoodUpdate", { id: playerId, food: amount });
            console.log(`Еда игрока ${nickname} установлена на ${amount}`);
        }

        if (cmd === "/gold") {
            players[playerId].gold = amount;
            io.emit("playerGoldUpdate", { id: playerId, gold: amount });
            console.log(`Золото игрока ${nickname} установлено на ${amount}`);
        }

        if (cmd === "/wood") {
            players[playerId].wood = amount;
            io.emit("playerWoodUpdate", { id: playerId, wood: amount });
            console.log(`Дерево игрока ${nickname} установлено на ${amount}`);
        }

        if (cmd === "/stone") {
            players[playerId].stone = amount;
            io.emit("playerStoneUpdate", { id: playerId, stone: amount });
            console.log(`Камень игрока ${nickname} установлен на ${amount}`);
        }
    });
}

module.exports = { setupCommands };

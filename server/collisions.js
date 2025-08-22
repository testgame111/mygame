const { players, fieldWidth, fieldHeight, radius } = require("./players");

function resolveCollisions() {
    const ids = Object.keys(players);

    for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            const p1 = players[ids[i]];
            const p2 = players[ids[j]];
            if (!p1 || !p2) continue;

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < radius * 2 && dist > 0) {
                const overlap = radius * 2 - dist;
                const nx = dx / dist;
                const ny = dy / dist;

                p1.x -= nx * overlap / 2;
                p1.y -= ny * overlap / 2;
                p2.x += nx * overlap / 2;
                p2.y += ny * overlap / 2;
            }
        }
    }

    // === Ограничение по карте для всех игроков ===
    for (let id of ids) {
        const p = players[id];
        p.x = Math.max(radius, Math.min(fieldWidth - radius, p.x));
        p.y = Math.max(radius, Math.min(fieldHeight - radius, p.y));
    }
}

module.exports = { resolveCollisions };

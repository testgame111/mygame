// public/ui/clanMenu.js
import { socket } from "../socket.js";
import { clanList, players, myIdRef } from "../state.js";

export function setupClanMenu() {
    const clanMenu = document.getElementById("clanMenu");

    const clanNameInput = document.getElementById("clanNameInput");
    const createClanBtn = document.getElementById("createClanBtn");

    // кнопки для управления своим кланом
    let leaveClanBtn = document.createElement("button");
    leaveClanBtn.id = "leaveClanBtn";
    leaveClanBtn.textContent = "Покинуть";
    leaveClanBtn.style.display = "none";
    clanMenu.appendChild(leaveClanBtn);

    let deleteClanBtn = document.createElement("button");
    deleteClanBtn.id = "deleteClanBtn";
    deleteClanBtn.textContent = "Удалить клан";
    deleteClanBtn.style.display = "none";
    clanMenu.appendChild(deleteClanBtn);

    const clanListDiv = document.getElementById("clanList");

    // === обработчики ===
    createClanBtn.onclick = () => {
        const name = clanNameInput.value.trim();
        if (name.length > 0) {
            socket.emit("createClan", { name });
            clanNameInput.value = "";
        }
    };

    leaveClanBtn.onclick = () => {
        socket.emit("leaveClan");
    };

    deleteClanBtn.onclick = () => {
        socket.emit("deleteClan");
    };

    function renderClans() {
        clanListDiv.innerHTML = "";

        const me = players[myIdRef.id];
        if (!me) return;

        // Если игрок без клана
        if (!me.clan) {
            clanNameInput.style.display = "block";
            createClanBtn.style.display = "block";
            leaveClanBtn.style.display = "none";
            deleteClanBtn.style.display = "none";

            if (clanList.length === 0) {
                const empty = document.createElement("div");
                empty.textContent = "Кланов пока нет";
                empty.style.opacity = "0.7";
                clanListDiv.appendChild(empty);
                return;
            }

            clanList.forEach(name => {
                const row = document.createElement("div");
                row.className = "clan-row";

                const label = document.createElement("span");
                label.textContent = name;

                const joinBtn = document.createElement("button");
                joinBtn.textContent = "Join";
                joinBtn.onclick = () => {
                    // ⚡ теперь отправляем заявку, а не сразу входим
                    socket.emit("requestJoinClan", { name });
                };

                row.appendChild(label);
                row.appendChild(joinBtn);
                clanListDiv.appendChild(row);
            });
        }
        // Если игрок состоит в клане
        else {
            clanNameInput.style.display = "none";
            createClanBtn.style.display = "none";
            clanListDiv.innerHTML = "";

            if (me.isLeader) {
                leaveClanBtn.style.display = "none";
                deleteClanBtn.style.display = "block";
            } else {
                leaveClanBtn.style.display = "block";
                deleteClanBtn.style.display = "none";
            }
        }
    }

    // слушаем обновления
    socket.on("clanListUpdate", renderClans);
    socket.on("playerClanUpdate", renderClans);

    // первая отрисовка
    renderClans();
}

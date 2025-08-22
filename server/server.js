const express = require("express");
const http = require("http");
const socketIO = require("socket.io");

const { setupSocketEvents } = require("./events");
const { setupCommands } = require("./commands");

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static(__dirname + "/../public"));

// Подключаем события сокетов
io.on("connection", (socket) => {
    setupSocketEvents(io, socket);
});

// Подключаем консольные команды
setupCommands(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
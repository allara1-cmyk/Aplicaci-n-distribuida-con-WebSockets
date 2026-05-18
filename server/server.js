const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});
const PORT = 3000;

io.on("connection", (socket) => {
    console.log("Usuario conectado:", socket.id);
    io.emit("systemMessage", {
        message: `${socket.id} ingresó al chat`
    });
    socket.on("chatMessage", (data) => {
        io.emit("chatMessage", data);
    });
    socket.on("imageMessage", (data) => {
        io.emit("imageMessage", data);
    });
    socket.on("typing", (data) => {
        socket.broadcast.emit("typing", {
            message: `${data.user} está escribiendo...`
        });
    });
    socket.on("stopTyping", () => {
        socket.broadcast.emit("stopTyping");
    });
    socket.on("disconnect", () => {
        console.log("Usuario desconectado:", socket.id);
        io.emit("systemMessage", {
            message: `${socket.id} salió del chat`
        });
    });
});
server.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});
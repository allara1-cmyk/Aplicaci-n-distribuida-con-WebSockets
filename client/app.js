const socket = io("http://localhost:3000");

const messages = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");
const imageInput = document.getElementById("imageInput");
const sendBtn = document.getElementById("sendBtn");
const typingIndicator = document.getElementById("typingIndicator");

let typing = false;
let timeout = null;

socket.on("chatMessage", (data) => {
    const div = document.createElement("div");
    div.classList.add("message");
    div.innerHTML = `
        <strong>${data.user}</strong>: ${data.message}
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
});


socket.on("imageMessage", (data) => {
    const div = document.createElement("div");
    div.classList.add("message");
    div.innerHTML = `
        <strong>${data.user}</strong><br>
        <img src="${data.image}" class="chat-image">
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
});


socket.on("systemMessage", (data) => {
    const div = document.createElement("div");
    div.classList.add("message");
    div.classList.add("system");
    div.innerText = data.message;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
});


socket.on("typing", (data) => {
    typingIndicator.innerText = data.message;
});


socket.on("stopTyping", () => {
    typingIndicator.innerText = "";
});


messageInput.addEventListener("input", () => {
    if (!typing) {
        typing = true;
        socket.emit("typing", {
            user: socket.id
        });
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        typing = false;
        socket.emit("stopTyping");
    }, 1000);
});

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (file && !file.type.startsWith("image/")) {
        alert("Solo se permiten archivos de imagen");
        imageInput.value = "";
    }
});

socket.on("disconnect", () => {
    const div = document.createElement("div");
    div.classList.add("message");
    div.classList.add("system");
    div.innerText = "Conexión perdida con el servidor";
    messages.appendChild(div);
});

sendBtn.addEventListener("click", () => {
    const message = messageInput.value.trim();
    const file = imageInput.files[0];
    if (message === "" && !file) {
        alert("Debe escribir un mensaje o seleccionar una imagen");
        return;
    }
    if (message !== "") {
        socket.emit("chatMessage", {
            user: socket.id,
            message: message
        });
        messageInput.value = "";
    }

    if (file) {
        if (!file.type.startsWith("image/")) {
            alert("El archivo seleccionado no es una imagen");
            return;
        }
        const reader = new FileReader();
        reader.onload = function (event) {
            socket.emit("imageMessage", {
                user: socket.id,
                image: event.target.result
            });
        };
        reader.readAsDataURL(file);
        imageInput.value = "";
    }

    socket.emit("stopTyping");
    typingIndicator.innerText = "";
}); 
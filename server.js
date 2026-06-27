const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: "*" }
});

// ✅ MongoDB

// ✅ MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/chatdb")
.then(() => {
    console.log("✅ MongoDB Connected");
})
.catch((err) => {
    console.log("❌ DB Error:", err);
});
// ✅ Serve frontend
app.use(express.static("public"));

// ✅ Socket
io.on("connection", (socket) => {
    console.log("👤 User connected");
    socket.on("typing", (user) => {
    socket.broadcast.emit("showTyping", user);
});

socket.on("stopTyping", () => {
    socket.broadcast.emit("hideTyping");
});

    // 🔹 Load old messages
    Message.find().then(messages => {
        socket.emit("loadMessages", messages);
    });

    // 🔹 Send message
    socket.on("sendMessage", async (data) => {
        console.log("📩 Message received:", data);

        const newMsg = new Message({
            user: data.user,
            text: data.text
        });

        await newMsg.save();

        io.emit("receiveMessage", newMsg);
    });
    socket.on("typing", (user) => {
    socket.broadcast.emit("showTyping", user);
});

socket.on("stopTyping", () => {
    socket.broadcast.emit("hideTyping");
});

    // 🔥 DELETE SINGLE MESSAGE (ADD THIS)
    socket.on("deleteMessage", async (id) => {
        console.log("Deleting:", id);

        await Message.findByIdAndDelete(id);

        io.emit("messageDeleted", id);
    });

    // 🔥 DELETE ALL MESSAGES (ADD THIS)
    socket.on("deleteAll", async () => {
        console.log("Deleting all messages");

        await Message.deleteMany({});

        io.emit("clearMessages");
    });

    socket.on("disconnect", () => {
        console.log("❌ User disconnected");
    });
});

// ✅ START SERVER
server.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
});
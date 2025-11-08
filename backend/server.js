/*const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db.js');
const authRoutes = require('./routes/auth.js');
const Message = require('./models/Message.js');
const User = require('./models/User.js');
const jwt = require('jsonwebtoken');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Body parser

// API Routes
app.use('/api/auth', authRoutes);

// --- Socket.IO Setup ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins (for development)
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // --- Chat Functionality ---
  socket.on('joinRoom', async (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);

    // Send message history to the user who just joined
    try {
      const messages = await Message.find({ room })
        .sort({ createdAt: -1 })
        .limit(50) // Get last 50 messages
        .populate('sender', 'name'); // Get sender's name

      // Send history to the joining socket only
      socket.emit('messageHistory', messages.reverse());
    } catch (error) {
      console.error('Error fetching message history:', error);
    }
  });

  socket.on('sendMessage', async ({ room, text, token }) => {
    if (!text || !room || !token) {
      return; // Ignore empty messages or missing data
    }

    try {
      // Authenticate the user via the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name');

      if (!user) {
        return; // Invalid user
      }

      // Create and save the message
      const msg = new Message({
        room,
        text,
        sender: user._id,
      });
      await msg.save();

      // Populate sender info for the client
      const messageToSend = {
        ...msg.toObject(),
        sender: { _id: user._id, name: user.name },
      };

      // Broadcast the new message to everyone in the room
      io.to(room).emit('receiveMessage', messageToSend);
    } catch (error) {
      console.error('Error in sendMessage:', error.message);
      // You could emit an error back to the sender
      socket.emit('chatError', 'Message failed to send. Please log in again.');
    }
  });

  // --- Video Call Signaling ---
  // (This provides the basic signaling server needed for WebRTC)
  
  socket.on('join-video-room', (roomId, peerId, userId) => {
    socket.join(roomId);
    console.log(`User ${userId} (Peer ${peerId}) joined video room ${roomId}`);
    // Announce to others in the room that a new user has connected
    socket.to(roomId).emit('user-connected', { peerId, userId });

    socket.on('signal', (payload) => {
        io.to(payload.toPeerId).emit('signal', {
            signal: payload.signal,
            fromPeerId: payload.fromPeerId
        });
    });

    socket.on('disconnect', () => {
      console.log(`User ${userId} (Peer ${peerId}) disconnected from video room ${roomId}`);
      socket.to(roomId).emit('user-disconnected', { peerId, userId });
    });
  });

  // --- General Disconnect ---
  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(
  PORT,
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
);
*/

const express = require("express");
const http = require("http");
const hash = (pwd) => require("crypto").createHash('sha256').update(pwd + 'iitrpr').digest('hex')

const socketIo = require("socket.io");
const path = require("path");
const db = require("./database.js").default
const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const parser = require("body-parser");
const cookie = require('cookie-parser');
const ck = require("cookie");
const PORT = 3000;

app.use(express.json());
app.use(cookie())
app.use(express.urlencoded({ extended: true }));
app.use(parser.urlencoded({ extended: true }));
app.use(parser.raw({ type: 'application/json' }));
app.use(parser.json());
app.use(express.static(path.join(__dirname, "public")));
// Faculty dashboard 
app.get("/", (req, res) => { 
    res.sendFile(path.join(__dirname, "public", "home.html"));
})
app.get("/home", (req, res) => { 
    res.sendFile(path.join(__dirname, "public", "home.html"));
})
app.get("/explore", (req, res) => { 
    res.sendFile(path.join(__dirname, "public", "explore.html"));
})



app.get("/signout", (req, res) => {
    res.clearCookie("name")
    res.clearCookie("email")
    res.clearCookie("id")
    res.redirect("/register#login")
})
app.get("/lib/index.js", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.js"))
})
app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "/register.html"));
});
app.get("/profile", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "/profile.html"));
});
app.get("/chat", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "/chat.html"));
});

//GET endpoints
app.get("/userDetails", async (req, res) => {
    const user = await db.users.id(req.cookies.id);
    delete user.password;
    res.json({ user });
});
app.get("/otherUserDetails", async (req, res) => {
    const user = await db.users.find({ _id: {$ne: req.query.id} });
    user.forEach(u => delete u.password);
    res.json({ user });
});
app.get("/connectionDetails", async (req, res) => {
    const user = await db.users.id(req.cookies.id);
    const connections = [];
    for (let i = 0; i < user.connections.length; i++) {
        const conn = await db.connections.id(user.connections[i]);
        connections.push(conn);
    }
    res.json({ connections });
});
app.get("/cred_change", async (req, res) => {
    res.sendFile(path.join(__dirname, "public", "/change.html"));
    
})
//POST request handlers
app.post("/verify", async (req, res) => {
    const { password } = req.body;
    const users = await db.users.find({ email: req.cookies.email });
    const user = users && users[0];
    if (user && user.password === hash(password)) {
        res.json({ status: "success" });
    } else {
        res.json({ status: "failure", message: "Invalid password." });
    }
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const users = await db.users.find({ email: email });
    const user = users && users[0];
    if (user && user.password === hash(password)) {
        res.cookie("name", user.name, { httpOnly: true });
        res.cookie("email", user.email, { httpOnly: true });
        res.cookie("id", user.id, { httpOnly: true });
        res.redirect("/profile");
    } else {
        //res.json({ status: "failure", message: "Invalid email or password." });
        res.redirect("/register#loginError");
    }
});

app.post("/connect", async (req, res) => {
    const { user_id } = req.body;
    const user = await db.users.id(user_id);
    const sender= await db.users.id(req.cookies.id);
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    const conn= await db.connections.create({ users: [user_id, req.cookies.id], messages: [] })
    await db.users.update_connections(user_id, conn.id, 'add');
    await db.users.update_connections(req.cookies.id, conn.id, 'add');
    res.json({ status: "success", connection_id: conn.id });
});

app.post("/register", async (req, res) => {
    const { email, password, branch, year, Interests,fullName, Bio } = req.body;
    // Check if user already exists
    const users = await db.users.find({ email: email });
    if (users && users.length > 0) {
        //res.json({ status: "failure", message: "User already exists." });
        res.redirect("/register#registerError");
        return

    } else {
        await db.users.create({ name: fullName, email: email, password: hash(password), connections: [], branch: branch, year: year, Bio: Bio, Image: '' });
            const id = await db.users.find({ email: email });
            res.cookie("name", fullName, { httpOnly: true });
            res.cookie("email", email, { httpOnly: true });
            res.cookie("id", id[0].id, { httpOnly: true });
        }
        res.redirect("/profile");
});
app.post("/change", async (req, res) => {
    const { email, password, branch, year, Interests,fullName, Bio } = req.body;
    // Check if user already exists
    const users = await db.users.find({ email: email });
    if (!(users && users.length > 0)) {
        //res.json({ status: "failure", message: "User already exists." });
        res.redirect("/register#registerError");
        return

    } else {
        await db.users.update(req.cookies.id,{ name: fullName, email: email, password: hash(password), connections: [], branch: branch, year: year, Bio: Bio/*, Image: ''*/ });
            const id = await db.users.find({ email: email });
            res.cookie("name", fullName, { httpOnly: true });
            res.cookie("email", email, { httpOnly: true });
            res.cookie("id", id[0].id, { httpOnly: true });
        }
        res.redirect("/profile");
});



//respond to post requests
const sockets={};
io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    let parsedCookies;
    if (socket.request.headers.cookie) {
        parsedCookies = ck.parse(socket.request.headers.cookie);
        console.log('Cookies:', parsedCookies);
        sockets[parsedCookies['id']]=socket;
    }

    socket.on("message", async (data) => {
        const conn = await db.connections.id(data.connection_id);
        db.connections.message_update(data.connection_id, data.message);
        conn.users.forEach(user_id=>{
            if(sockets[user_id] && user_id!=parsedCookies['id']){
                sockets[user_id].emit("message", data);
            }   
        });
    });

    socket.on("disconnect", () => {
        console.log("A user disconnected:", socket.id);
        for (const [id, sock] of Object.entries(sockets)) {
            if (sock === socket) {
                delete sockets[id];
                break;
            }
        }
    });
    
})

// Start the server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
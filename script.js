// ============================
// CONNECTUP PROJECT SCRIPT.JS
// Integrated with Backend API
// ============================
/*
// --- Configuration ---
const API_BASE_URL = 'http://localhost:3000/api';
const SOCKET_URL = 'http://localhost:3000';
let socket; // Will be initialized on dashboard load

// --- Global Helpers ---
function showNotification(message, isError = false) {
  // This is a placeholder. You should build a proper notification UI.
  // Using alert() is blocking, but simple for this example.
  const prefix = isError ? '⚠️' : '✅';
  alert(`${prefix} ${message}`);
}

function getToken() {
  return localStorage.getItem('token');
}

// --------- NAVIGATION ---------
function goHome() {
  window.location.href = 'index.html';
}

function goToLogin() {
  window.location.href = 'login.html';
}

function goToSignup() {
  window.location.href = 'signup.html';
}

function goToDashboard() {
  window.location.href = 'home.html';
}

// --------- SIGNUP FORM ---------
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = signupForm.querySelector("input[type='text']").value.trim();
    const email = signupForm.querySelector("input[type='email']").value.trim();
    const password =
      signupForm.querySelector("input[type='password']").value.trim();

    if (!name || !email || !password) {
      showNotification('Please fill in all required fields!', true);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message || 'Account created successfully!');
        window.location.href = 'login.html';
      } else {
        // This 'else' block is where the check is handled.
        // It shows the "User already exists" message from your server.
        showNotification(data.message || 'Signup failed.', true);
      }
    } catch (err) {
      console.error(err);
      showNotification('Something went wrong during signup!', true);
    }
  });
}

// --------- LOGIN FORM ---------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      showNotification('Please enter valid credentials!', true);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        showNotification('Logged in successfully!');
        window.location.href = 'home.html';
      } else {
        showNotification(data.message || 'Login failed.', true);
      }
    }
    catch (err) {
      console.error(err);
      showNotification('Error during login!', true);
    }
  });
}


// --------- DASHBOARD (home.html) ---------
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (socket) {
    socket.disconnect();
  }
  showNotification('You have been logged out successfully.');
  window.location.href = 'index.html';
}

function goToProfile() {
  showNotification('Profile feature coming soon!', false);
}

// --- Protect home page (only for logged-in users) ---
if (window.location.pathname.endsWith('home.html')) {
  const token = getToken();

  if (!token) {
    showNotification('Please log in first!', true);
    window.location.href = 'login.html';
  } else {
    // **NEW:** Verify token with the backend
    fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Session expired');
        }
        return res.json();
      })
      .then((user) => {
        // Token is valid, user is authenticated.
        console.log('User authenticated:', user.name);
        // **NEW:** Initialize Socket.IO connection
        initializeSocket(token);
      })
      .catch((err) => {
        console.error(err.message);
        // Token is invalid or expired
        logout(); // This will clear local storage and redirect
      });
  }
}

// --------- BUTTON ANIMATIONS ---------
document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('mouseenter', () => {
    btn.style.transform = 'scale(1.05)';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'scale(1)';
  });
});

// --------- CHAT PAGE (NOW WITH SOCKET.IO) ---------
const chatRooms = document.getElementById('chatRooms');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatTitle = document.getElementById('chatTitle');

let currentRoom = 'general';
let localUser = JSON.parse(localStorage.getItem('user') || '{}');

// **NEW:** This function connects to the Socket.IO server
function initializeSocket(token) {
  if (typeof io === 'undefined') {
    console.error('Socket.IO client library not loaded!');
    return;
  }
  
  socket = io(SOCKET_URL);

  socket.on('connect', () => {
    console.log('Connected to Socket.IO server!');
    // Automatically join the default room
    if (chatRooms) {
      socket.emit('joinRoom', currentRoom);
    }
  });

  // **NEW:** Listen for message history when joining a room
  socket.on('messageHistory', (messages) => {
    if (!chatMessages) return;
    chatMessages.innerHTML = '';
    messages.forEach((msg) => renderMessage(msg, false));
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });

  // **NEW:** Listen for new messages
  socket.on('receiveMessage', (msg) => {
    renderMessage(msg, true);
  });

  // **NEW:** Listen for chat errors
  socket.on('chatError', (errorMessage) => {
    showNotification(errorMessage, true);
  });
}

// **NEW:** Renders a single message object from the server
function renderMessage(msg, isNew = false) {
  if (!chatMessages) return;

  const div = document.createElement('div');
  const isSent = msg.sender._id === localUser.id;
  div.classList.add('message', isSent ? 'sent' : 'received');
  
  // Add animation for new messages
  if (isNew) {
    div.classList.add('pop-latest');
    setTimeout(() => div.classList.remove('pop-latest'), 400);
  }

  // Display sender's name if it's not from the current user
  const senderName = isSent ? 'You' : msg.sender.name;
  div.innerHTML = `<span class="sender-name">${senderName}</span><p>${msg.text}</p>`;
  
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

if (chatRooms) {
  chatRooms.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI') {
      const newRoom = e.target.dataset.room;
      if (newRoom === currentRoom) return; // Already in this room

      document
        .querySelectorAll('.chat-list li')
        .forEach((li) => li.classList.remove('active'));
      e.target.classList.add('active');

      currentRoom = newRoom;
      chatTitle.textContent = e.target.textContent;

      // **NEW:** Join the new room via Socket.IO
      if (socket) {
        socket.emit('joinRoom', currentRoom);
      } else {
        showNotification('Chat is not connected. Please refresh.', true);
      }
    }
  });
}

if (chatForm && chatMessages) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chatMessage');
    const text = input.value.trim();
    if (!text) return;
    const token = getToken();

    if (!socket) {
      showNotification('Not connected to chat. Please refresh.', true);
      return;
    }
    
    if (!token) {
      showNotification('You are not logged in. Please refresh.', true);
      return;
    }

    // **NEW:** Emit the message to the server
    socket.emit('sendMessage', {
      room: currentRoom,
      text: text,
      token: token,
    });

    // Don't show a typing indicator or bot reply,
    // as we now wait for the real message from the server.
    
    input.value = '';
  });
}

// --------- VIDEO CALL PAGE ---------
// (This section remains mostly the same, as the WebRTC
// logic will need to be built out using the signaling
// server events: 'join-video-room', 'user-connected', 'signal', etc.)

const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');

async function startVideo() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localVideo.srcObject = stream;
    // **NEXT STEP:** You would now use this stream to
    // initiate a WebRTC connection, using 'socket'
    // to send/receive signaling messages.
  } catch (err) {
    showNotification('Error accessing camera/mic: ' + err.message, true);
  }
}

const micBtn = document.getElementById('toggleMic');
const camBtn = document.getElementById('toggleCam');
const endBtn = document.getElementById('endCall');

if (micBtn && camBtn && endBtn) {
  let micEnabled = true;
  let camEnabled = true;

  micBtn.addEventListener('click', () => {
    const stream = localVideo.srcObject;
    if (!stream) return;
    stream.getAudioTracks().forEach((track) => (track.enabled = !track.enabled));
    micEnabled = !micEnabled;
    micBtn.textContent = micEnabled ? '🎤' : '🔇';
  });

  camBtn.addEventListener('click', () => {
    const stream = localVideo.srcObject;
    if (!stream) return;
    stream.getVideoTracks().forEach((track) => (track.enabled = !track.enabled));
    camEnabled = !camEnabled;
    camBtn.textContent = camEnabled ? '📷' : '🚫';
  });

  endBtn.addEventListener('click', () => {
    const stream = localVideo.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      localVideo.srcObject = null;
    }
    // You would also emit a 'leave-room' socket event here
    showNotification('Call ended.');
    window.location.href = 'home.html';
  });
}

if (localVideo) startVideo();

// =====================================================
// CONNECTUP PROJECT — Master Script File
// Handles navigation, login/signup, chat, and video call
// =====================================================
*/

// --------- NAVIGATION ---------
function goHome() {
  window.location.href = "index.html";
}

function goToLogin() {
  window.location.href = "login.html";
}

function goToSignup() {
  window.location.href = "signup.html";
}

function goToDashboard() {
  window.location.href = "home.html";
}

function logout() {
  alert("👋 You have been logged out successfully.");
  window.location.href = "index.html";
}

function goToProfile() {
  alert("📄 Profile feature coming soon!");
}



// =====================================================
// SIGNUP PAGE
// =====================================================
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = signupForm.querySelector("input[type='text']").value.trim();
    const email = signupForm.querySelector("input[type='email']").value.trim();
    const password = signupForm.querySelector("input[type='password']").value.trim();

    if (!name || !email || !password) {
      alert("⚠️ Please fill in all required fields!");
      return;
    }

    // Save temporary data (for display)
    localStorage.setItem("connectupUser", name);

    alert(`✅ Welcome, ${name}! Your account has been created successfully.`);
    window.location.href = "login.html";
  });
}



// =====================================================
// LOGIN PAGE
// =====================================================
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value.trim();

    if (!email || !pass) {
      alert("⚠️ Please enter valid credentials!");
      //return;
    }
    
    alert("🎉 Logged in successfully!");
    window.location.href = "home.html";
  });
}



// =====================================================
// CHAT PAGE — MULTIPLE ROOMS + TYPING INDICATOR
// =====================================================
const chatRooms = document.getElementById("chatRooms");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatTitle = document.getElementById("chatTitle");

// Chat data
const chats = {
  general: [{ sender: "bot", text: "Hey there 👋 Welcome to General Chat!" }],
  study: [{ sender: "bot", text: "📚 Study Buddies — find partners for your subjects!" }],
  gaming: [{ sender: "bot", text: "🎮 Gaming Room — who’s up for a late-night match?" }],
  friends: [{ sender: "bot", text: "🤝 Meet New Friends — say hi to someone new!" }]
};

let currentRoom = "general";

// Render all messages in a chat room
function renderMessages(room) {
  chatMessages.innerHTML = "";
  chats[room].forEach((msg) => {
    const div = document.createElement("div");
    div.classList.add("message", msg.sender === "user" ? "sent" : "received");
    div.innerHTML = `<p>${msg.text}</p>`;
    chatMessages.appendChild(div);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add a single new message (with animation)
function addMessage(room, sender, text) {
  chats[room].push({ sender, text });
  const msg = document.createElement("div");
  msg.classList.add("message", sender === "user" ? "sent" : "received", "pop-latest");
  msg.innerHTML = `<p>${text}</p>`;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Remove animation class after a short delay
  setTimeout(() => msg.classList.remove("pop-latest"), 400);
}

// Switch between chat rooms
if (chatRooms) {
  chatRooms.addEventListener("click", (e) => {
    if (e.target.tagName === "LI") {
      document.querySelectorAll(".chat-list li").forEach((li) => li.classList.remove("active"));
      e.target.classList.add("active");
      currentRoom = e.target.dataset.room;
      chatTitle.textContent =
        currentRoom === "study"
          ? "Study Buddies"
          : currentRoom === "gaming"
            ? "Gaming Room"
            : currentRoom === "friends"
              ? "New Friends"
              : "General Chat";
      renderMessages(currentRoom);
    }
  });
}

// Typing indicator element
function showTypingIndicator() {
  const typing = document.createElement("div");
  typing.classList.add("message", "received", "typing");
  typing.innerHTML = `<div class="dots"><span></span><span></span><span></span></div>`;
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return typing;
}

// Handle message sending
if (chatForm && chatMessages) {
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chatMessage");
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    addMessage(currentRoom, "user", text);

    // Show typing indicator
    const typing = showTypingIndicator();

    // Bot reply after delay
    setTimeout(() => {
      typing.remove();

      const replyText =
        currentRoom === "study"
          ? "📘 Great! What subject are you studying today?"
          : currentRoom === "gaming"
            ? "🔥 Nice! Which game are you playing?"
            : currentRoom === "friends"
              ? "😊 Awesome! Meeting new people is always fun!"
              : "🤖 Got your message!";
      addMessage(currentRoom, "bot", replyText);
    }, 1500);

    input.value = "";
  });

  renderMessages(currentRoom);
}



// =====================================================
// VIDEO CALL PAGE — CAMERA, MIC, END CALL
// =====================================================
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");

async function startVideo() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.srcObject = stream;
  } catch (err) {
    alert("🎥 Error accessing camera/mic: " + err.message);
  }
}

const micBtn = document.getElementById("toggleMic");
const camBtn = document.getElementById("toggleCam");
const endBtn = document.getElementById("endCall");

if (micBtn && camBtn && endBtn) {
  let micEnabled = true;
  let camEnabled = true;

  micBtn.addEventListener("click", () => {
    const stream = localVideo.srcObject;
    if (!stream) return;
    stream.getAudioTracks().forEach(track => (track.enabled = !track.enabled));
    micEnabled = !micEnabled;
    micBtn.textContent = micEnabled ? "🎤" : "🔇";
  });

  camBtn.addEventListener("click", () => {
    const stream = localVideo.srcObject;
    if (!stream) return;
    stream.getVideoTracks().forEach(track => (track.enabled = !track.enabled));
    camEnabled = !camEnabled;
    camBtn.textContent = camEnabled ? "📷" : "🚫";
  });

  endBtn.addEventListener("click", () => {
    const stream = localVideo.srcObject;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      localVideo.srcObject = null;
    }
    alert("📞 Call ended.");
    window.location.href = "home.html";
  });
}

if (localVideo) startVideo();



// =====================================================
// BUTTON HOVER ANIMATION (global small touch)
// =====================================================
document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("mouseenter", () => (btn.style.transform = "scale(1.05)"));
  btn.addEventListener("mouseleave", () => (btn.style.transform = "scale(1)"));
});
// --------- PROFILE PAGE ---------
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileBio = document.getElementById("profileBio");
const profileCollege = document.getElementById("profileCollege");
const profilePic = document.getElementById("profilePic");
const uploadPic = document.getElementById("uploadPic");
const saveProfile = document.getElementById("saveProfile");

// Load saved profile info
if (profileName && profileEmail) {
  const user = localStorage.getItem("connectupUser") || "User";
  profileName.textContent = user;
  profileEmail.textContent = `${user.toLowerCase().replace(/\s/g, "")}@connectup.com`;

  const storedPic = localStorage.getItem("connectupPic");
  const storedBio = localStorage.getItem("connectupBio");
  const storedCollege = localStorage.getItem("connectupCollege");

  if (storedPic) profilePic.src = storedPic;
  if (storedBio) profileBio.value = storedBio;
  if (storedCollege) profileCollege.value = storedCollege;
}

// Upload profile picture
if (uploadPic) {
  uploadPic.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        profilePic.src = reader.result;
        localStorage.setItem("connectupPic", reader.result);
      };
      reader.readAsDataURL(file);
    }
  });
}

// Save profile info
if (saveProfile) {
  saveProfile.addEventListener("click", () => {
    localStorage.setItem("connectupBio", profileBio.value);
    localStorage.setItem("connectupCollege", profileCollege.value);
    alert("✅ Profile saved successfully!");
  });
}
// --------- EXPLORE PAGE ---------
const exploreGrid = document.getElementById("exploreGrid");

if (exploreGrid) {
  const explorePeople = [
    {
      name: "Aarav Sharma",
      tag: "🎮 Gaming Enthusiast",
      image: "https://i.ibb.co/3ytNDrp/pfp1.jpg"
    },
    {
      name: "Ishita Verma",
      tag: "📚 CS Student | Java Dev",
      image: "https://i.ibb.co/zPn8GCV/pfp2.jpg"
    },
    {
      name: "Karan Patel",
      tag: "🤝 Loves making new friends",
      image: "https://i.ibb.co/n0RJn4h/pfp3.jpg"
    },
    {
      name: "Meera Singh",
      tag: "🧠 Machine Learning | IIT Ropar",
      image: "https://i.ibb.co/mJVCV8V/pfp4.jpg"
    },
    {
      name: "Rohit Mehta",
      tag: "🎧 Music + Gaming Combo",
      image: "https://i.ibb.co/7pHZnCm/pfp5.jpg"
    },
  ];

  explorePeople.forEach((person) => {
    const card = document.createElement("div");
    card.classList.add("explore-card");
    card.innerHTML = `
      <img src="${person.image}" alt="${person.name}">
      <h3>${person.name}</h3>
      <p>${person.tag}</p>
      <button class="btn-connect">Connect</button>
    `;
    card.querySelector(".btn-connect").addEventListener("click", () => {
      alert(`✨ Connection request sent to ${person.name}!`);
    });
    exploreGrid.appendChild(card);
  });
}

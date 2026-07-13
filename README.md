# 📸 Online Photo Booth

A minimal, real-time online Photo Booth web application where multiple people can join the same room, see each other's live camera feeds, take synchronized pictures, choose from 10 layout templates, and download a single combined image.

Built with a premium dark-canvas theme inspired by the **HashiCorp Design System** (charcoal surfaces, translucent hairlines, and bright product color accents).

---

## 🚀 Core Features:

- **Anonymous Room Creation:** Create rooms with a participant limit (**2, 3, or 4**) or join existing rooms using a 6-character room code.
- **P2P Live Video Streams:** PeerJS handles direct WebRTC video streaming between participant browsers without passing media data through the server.
- **Mesh Connection Coordination:** Utilizes deterministic lexicographical matching to connect streams with zero duplicate lines.
- **Host Countdown Control:** Only the room creator (Host) can initiate the countdown. The button activates only when all connected participants toggle their ready status.
- **Synchronized Countdown:** A synchronized overlay timer (`3... 2... 1... Smile! 🙂`) coordinates all screens to capture their local camera feed at the exact same moment.
- **10 Custom Canvas Templates:** Renders collages locally on each browser using HTML Canvas, allowing each user to choose and download their preferred layout:
  - Classic Vertical Strips (2, 3, or 4 Photos)
  - Classic Quad Grids (2×2 Grid)
  - Horizontal Strips (2, 3, or 4 Photos)
  - Split Widescreen Feature Layouts
  - Top Spotlight Layouts
  - Polaroid Card Layouts (side-by-side white frames with cursive participant names)
- **High-Quality Local Crop:** Employs canvas calculations equivalent to `object-fit: cover` to center-crop image coordinates without distortion.
- **Watermark Stamp:** Auto-stamps the room code and date at the bottom of the download, matching real-world booth prints.
- **Zero Server-Side Storage:** No database or cloud storage is used. Captured images exist strictly in memory during transmission and are compiled client-side.

---

## 🛠️ Technology Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Lucide Icons, HTML Canvas API
- **Backend:** Node.js, Express, Socket.io (coordinates rooms, syncs countdowns, collects images)
- **WebRTC Signalling:** PeerJS Client (connecting via public cloud server `0.peerjs.com`)

---

## 📂 Project Organization

A summary of the file layout:
- **`client/`**: React source codes, pages, components, utils, and Tailwind configurations.
- **`server/`**: Express socket server and in-memory room controllers.
- **`package.json`**: Root script registry to trigger client/server concurrently.
- **`structure.txt`**: Architectural details and P2P connection logic documentation.
- **`userguide.txt`**: Operations manual detailing the user experience step-by-step.

---

## 💻 Quick Start (Run Locally)

Prerequisite: Node.js (v18+) installed.

1. **Install Dependencies:** Run the workspace installation command from the root directory to install packages for both frontend and backend concurrently:
   ```bash
   npm run install:all
   ```
2. **Start Dev Servers:** Run the dev command to launch the client on port 5173 and server on port 5000:
   ```bash
   npm run dev
   ```
3. **Simulate a Room:**
   - Open `http://localhost:5173` in a normal window (Alice).
   - Open `http://localhost:5173` in an Incognito window (Bob).
   - Follow the detailed steps in [userguide.txt](./userguide.txt) to connect, ready up, snap, and download!

---

## 🌐 Live Deployment Guidelines

### 1. Deploy the Server (Render)
- Deploy as a **Web Service** on Render (free).
- Set the **Root Directory** option to `server`.
- Keep build command as `npm install` and start command as `npm start`.
- Note down the generated Render backend URL.

### 2. Deploy the Client (Vercel)
- Deploy as a project on Vercel (free).
- Set the **Root Directory** option to `client`.
- Add an **Environment Variable**:
  - **Key:** `VITE_SERVER_URL`
  - **Value:** *Your Render backend URL* (e.g. `https://photobooth-backend.onrender.com`)
- Rewrites are configured in [vercel.json](./client/vercel.json) to automatically prevent 404s when nested room links are refreshed.

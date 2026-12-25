import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 10e6, // 10MB for custom fighter portraits / compressed themes
});

// In-memory room registry (room ID -> state)
const rooms = new Map();

function generateRoomId() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const id = `SKU-${digits}`;
  if (rooms.has(id)) return generateRoomId();
  return id;
}

function serializeRoom(room) {
  return {
    id: room.id,
    createdAt: room.createdAt,
    status: room.status, // waiting | selecting | fighting
    themeId: room.themeId,
    themePayload: room.themePayload || null,
    bestOf: room.bestOf,
    hostSocketId: room.hostSocketId,
    players: room.players.map((p) => ({
      slot: p.slot,
      socketId: p.socketId,
      name: p.name,
      fighterId: p.fighterId,
      fighterPayload: p.fighterPayload || null,
      ready: p.ready,
    })),
  };
}

function cleanupRoomIfEmpty(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;
  if (room.players.length === 0) {
    rooms.delete(roomId);
  }
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'SKU Warriors Multiplayer Server',
    activeRooms: rooms.size,
    uptime: Math.round(process.uptime()),
  });
});

app.get('/api/rooms', (req, res) => {
  const publicRooms = [];
  for (const room of rooms.values()) {
    if (room.status === 'waiting' && room.players.length < 2) {
      publicRooms.push({
        id: room.id,
        hostName: room.players[0]?.name || 'Warrior',
        playersCount: room.players.length,
        themeId: room.themeId,
      });
    }
  }
  res.json({ rooms: publicRooms.slice(0, 20) });
});

io.on('connection', (socket) => {
  let joinedRoomId = null;

  const leaveCurrentRoom = () => {
    if (!joinedRoomId) return;
    const room = rooms.get(joinedRoomId);
    if (room) {
      room.players = room.players.filter((p) => p.socketId !== socket.id);
      room.status = 'waiting';
      if (room.players.length > 0) {
        room.hostSocketId = room.players[0].socketId;
        room.players[0].slot = 0;
        room.players[0].ready = false;
        io.to(joinedRoomId).emit('room:updated', serializeRoom(room));
        io.to(joinedRoomId).emit('room:peer_left', { message: 'Opponent left the room.' });
      }
      cleanupRoomIfEmpty(joinedRoomId);
    }
    socket.leave(joinedRoomId);
    joinedRoomId = null;
  };

  socket.on('room:create', (payload = {}, cb) => {
    leaveCurrentRoom();
    const roomId = payload.customId && /^SKU-[A-Z0-9]{4,8}$/i.test(payload.customId)
      ? payload.customId.toUpperCase()
      : generateRoomId();

    const room = {
      id: roomId,
      createdAt: Date.now(),
      status: 'waiting',
      themeId: payload.themeId || 'skucet-a-block',
      themePayload: payload.themePayload || null,
      bestOf: payload.bestOf || 3,
      hostSocketId: socket.id,
      players: [
        {
          slot: 0,
          socketId: socket.id,
          name: (payload.playerName || 'Player 1').slice(0, 24),
          fighterId: payload.fighterId || 'anantapur-ace',
          fighterPayload: payload.fighterPayload || null,
          ready: false,
        },
      ],
    };

    rooms.set(roomId, room);
    socket.join(roomId);
    joinedRoomId = roomId;

    const info = serializeRoom(room);
    if (typeof cb === 'function') cb({ ok: true, room: info, slot: 0 });
    io.to(roomId).emit('room:updated', info);
  });

  socket.on('room:join', (payload = {}, cb) => {
    const raw = String(payload.roomId || '').trim().toUpperCase();
    const roomId = raw.startsWith('SKU-') ? raw : `SKU-${raw}`;
    const room = rooms.get(roomId);

    if (!room) {
      if (typeof cb === 'function') cb({ ok: false, error: `Room "${roomId}" not found. Ask your friend to create it first.` });
      return;
    }
    if (room.players.length >= 2 && !room.players.some((p) => p.socketId === socket.id)) {
      if (typeof cb === 'function') cb({ ok: false, error: `Room "${roomId}" is already full (2/2 players).` });
      return;
    }

    leaveCurrentRoom();
    room.players.push({
      slot: 1,
      socketId: socket.id,
      name: (payload.playerName || 'Player 2').slice(0, 24),
      fighterId: payload.fighterId || 'cse-striker',
      fighterPayload: payload.fighterPayload || null,
      ready: false,
    });
    room.status = 'selecting';
    socket.join(roomId);
    joinedRoomId = roomId;

    const info = serializeRoom(room);
    if (typeof cb === 'function') cb({ ok: true, room: info, slot: 1 });
    io.to(roomId).emit('room:updated', info);
  });

  socket.on('room:select', (payload = {}) => {
    if (!joinedRoomId) return;
    const room = rooms.get(joinedRoomId);
    if (!room) return;

    const player = room.players.find((p) => p.socketId === socket.id);
    if (!player) return;

    if (payload.name) player.name = String(payload.name).slice(0, 24);
    if (payload.fighterId) player.fighterId = payload.fighterId;
    if (payload.fighterPayload !== undefined) player.fighterPayload = payload.fighterPayload;
    if (typeof payload.ready === 'boolean') player.ready = payload.ready;

    // Host controls arena theme
    if (room.hostSocketId === socket.id) {
      if (payload.themeId) room.themeId = payload.themeId;
      if (payload.themePayload !== undefined) room.themePayload = payload.themePayload;
    }

    const bothReady = room.players.length === 2 && room.players.every((p) => p.ready);
    if (bothReady && room.status !== 'fighting') {
      room.status = 'fighting';
      io.to(joinedRoomId).emit('room:updated', serializeRoom(room));
      io.to(joinedRoomId).emit('match:start', {
        room: serializeRoom(room),
        startedAt: Date.now(),
      });
      return;
    }

    io.to(joinedRoomId).emit('room:updated', serializeRoom(room));
  });

  // Live fighting input relay (guest -> host, low latency)
  socket.on('fight:input', (input) => {
    if (!joinedRoomId) return;
    socket.to(joinedRoomId).emit('fight:input', {
      from: socket.id,
      input,
      t: Date.now(),
    });
  });

  // Authoritative state snapshot relay (host -> guest)
  socket.on('fight:state', (snapshot) => {
    if (!joinedRoomId) return;
    socket.to(joinedRoomId).emit('fight:state', snapshot);
  });

  // Event relay (super banner, KO, audio cue, emote, taunt)
  socket.on('fight:event', (evt) => {
    if (!joinedRoomId) return;
    socket.to(joinedRoomId).emit('fight:event', evt);
  });

  // Rematch / back to lobby
  socket.on('room:rematch', () => {
    if (!joinedRoomId) return;
    const room = rooms.get(joinedRoomId);
    if (!room) return;
    room.status = 'selecting';
    room.players.forEach((p) => {
      p.ready = false;
    });
    io.to(joinedRoomId).emit('room:updated', serializeRoom(room));
    io.to(joinedRoomId).emit('match:reset', { room: serializeRoom(room) });
  });

  // Quick lobby chat / Telugu taunt messages
  socket.on('room:chat', (msg) => {
    if (!joinedRoomId || !msg) return;
    io.to(joinedRoomId).emit('room:chat', {
      from: socket.id,
      sender: String(msg.sender || 'Warrior').slice(0, 24),
      text: String(msg.text || '').slice(0, 140),
      t: Date.now(),
    });
  });

  socket.on('room:leave', () => {
    leaveCurrentRoom();
  });

  socket.on('disconnect', () => {
    leaveCurrentRoom();
  });
});

// Serve built production frontend if dist exists
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return;
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

server.listen(PORT, () => {
  console.log(`\n🔥 SKU Warriors Multiplayer Server running on http://localhost:${PORT}`);
  console.log(`   Share this port/host with friends for live Online Room IDs (SKU-XXXX)\n`);
});

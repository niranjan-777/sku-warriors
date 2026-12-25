import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Copy, Check, ArrowLeft, Flame, Send, Users } from 'lucide-react';
import { io } from 'socket.io-client';
import FighterAvatar from './FighterAvatar';

export default function OnlineLobby({
  cms,
  socketRef,
  activeRoom,
  setActiveRoom,
  onBack,
  onMatchStart,
}) {
  const [connected, setConnected] = useState(false);
  const [connError, setConnError] = useState('');
  const [playerName, setPlayerName] = useState('SKU Warrior');
  const [joinCode, setJoinCode] = useState('');
  const [myFighterId, setMyFighterId] = useState(cms.fighters[0]?.id);
  const [selectedThemeId, setSelectedThemeId] = useState(cms.themes[0]?.id);
  const [mySlot, setMySlot] = useState(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([]);
  const [publicRooms, setPublicRooms] = useState([]);

  useEffect(() => {
    // Allow inviting via ?room=SKU-1234 query param
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');
    if (urlRoom) setJoinCode(urlRoom.toUpperCase());

    const serverUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    if (!socketRef.current) {
      socketRef.current = io(serverUrl, {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
      });
    }
    const socket = socketRef.current;

    const onConnect = () => {
      setConnected(true);
      setConnError('');
    };
    const onDisconnect = () => setConnected(false);
    const onConnectErr = () => {
      setConnected(false);
      const isGhPages = /github\.io$/i.test(window.location.hostname);
      setConnError(
        isGhPages && !import.meta.env.VITE_SOCKET_URL
          ? 'Online Room IDs need the Socket.IO server deployed (free on Render). Set VITE_SOCKET_URL in GitHub Variables once deployed!'
          : 'Multiplayer server not detected. Run "npm run dev:all" locally to start the Socket.IO room server.'
      );
    };
    const onRoomUpdated = (room) => {
      setActiveRoom(room);
      const me = room.players.find((p) => p.socketId === socket.id);
      if (me) setMySlot(me.slot);
    };
    const onMatchStartEvt = ({ room }) => {
      const me = room.players.find((p) => p.socketId === socket.id);
      const slot = me ? me.slot : 0;
      const p1Obj = room.players[0];
      const p2Obj = room.players[1];
      const p1Fighter = p1Obj?.fighterPayload || cms.fighters.find((f) => f.id === p1Obj?.fighterId) || cms.fighters[0];
      const p2Fighter = p2Obj?.fighterPayload || cms.fighters.find((f) => f.id === p2Obj?.fighterId) || cms.fighters[1] || cms.fighters[0];
      const arenaTheme = room.themePayload || cms.themes.find((t) => t.id === room.themeId) || cms.themes[0];
      onMatchStart({
        room,
        slot,
        p1: p1Fighter,
        p2: p2Fighter,
        theme: arenaTheme,
        mode: slot === 0 ? 'online_host' : 'online_guest',
      });
    };
    const onChat = (msg) => {
      setMessages((prev) => [...prev.slice(-24), msg]);
    };
    const onPeerLeft = ({ message }) => {
      setMessages((prev) => [...prev, { sender: 'SYSTEM', text: message, t: Date.now() }]);
    };
    const onMatchReset = ({ room }) => {
      if (room) setActiveRoom(room);
    };

    if (socket.connected) setConnected(true);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectErr);
    socket.on('room:updated', onRoomUpdated);
    socket.on('match:start', onMatchStartEvt);
    socket.on('match:reset', onMatchReset);
    socket.on('room:chat', onChat);
    socket.on('room:peer_left', onPeerLeft);

    const apiBase = import.meta.env.VITE_SOCKET_URL || '';
    fetch(`${apiBase}/api/rooms`)
      .then((r) => (r.ok ? r.json() : { rooms: [] }))
      .then((d) => setPublicRooms(d.rooms || []))
      .catch(() => {});

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectErr);
      socket.off('room:updated', onRoomUpdated);
      socket.off('match:start', onMatchStartEvt);
      socket.off('match:reset', onMatchReset);
      socket.off('room:chat', onChat);
      socket.off('room:peer_left', onPeerLeft);
    };
  }, [cms, socketRef, setActiveRoom, onMatchStart]);

  const myFighter = cms.fighters.find((f) => f.id === myFighterId) || cms.fighters[0];
  const myTheme = cms.themes.find((t) => t.id === selectedThemeId) || cms.themes[0];

  // Keep payload compact (strip huge raw audio data URLs over 250KB if needed)
  const compactFighterPayload = (f) => ({
    ...f,
    audio: Object.fromEntries(
      Object.entries(f.audio || {}).map(([k, v]) => [
        k,
        { ...v, audioUrl: v.audioUrl && v.audioUrl.length < 300000 ? v.audioUrl : '' },
      ])
    ),
  });

  const handleCreateRoom = () => {
    setErrorMsg('');
    const socket = socketRef.current;
    if (!socket || !connected) {
      setErrorMsg('Start the multiplayer server first using "npm run dev:all".');
      return;
    }
    socket.emit(
      'room:create',
      {
        playerName: playerName.trim() || 'Player 1',
        fighterId: myFighter.id,
        fighterPayload: compactFighterPayload(myFighter),
        themeId: myTheme.id,
        themePayload: myTheme,
        bestOf: cms.settings.bestOf || 3,
      },
      (res) => {
        if (res?.ok) {
          setActiveRoom(res.room);
          setMySlot(res.slot);
        } else {
          setErrorMsg(res?.error || 'Could not create room.');
        }
      }
    );
  };

  const handleJoinRoom = (overrideCode) => {
    setErrorMsg('');
    const code = (overrideCode || joinCode).trim().toUpperCase();
    if (!code) {
      setErrorMsg('Enter your friend’s Room ID (example: SKU-4821).');
      return;
    }
    const socket = socketRef.current;
    if (!socket || !connected) {
      setErrorMsg('Start the multiplayer server first using "npm run dev:all".');
      return;
    }
    socket.emit(
      'room:join',
      {
        roomId: code,
        playerName: playerName.trim() || 'Player 2',
        fighterId: myFighter.id,
        fighterPayload: compactFighterPayload(myFighter),
      },
      (res) => {
        if (res?.ok) {
          setActiveRoom(res.room);
          setMySlot(res.slot);
        } else {
          setErrorMsg(res?.error || 'Could not join room.');
        }
      }
    );
  };

  const handleSelectFighter = (f) => {
    setMyFighterId(f.id);
    if (activeRoom && socketRef.current) {
      socketRef.current.emit('room:select', {
        fighterId: f.id,
        fighterPayload: compactFighterPayload(f),
      });
    }
  };

  const handleSelectTheme = (t) => {
    setSelectedThemeId(t.id);
    if (activeRoom && socketRef.current && mySlot === 0) {
      socketRef.current.emit('room:select', {
        themeId: t.id,
        themePayload: t,
      });
    }
  };

  const handleToggleReady = () => {
    if (!activeRoom || !socketRef.current) return;
    const me = activeRoom.players.find((p) => p.socketId === socketRef.current.id);
    socketRef.current.emit('room:select', {
      ready: !me?.ready,
      fighterId: myFighter.id,
      fighterPayload: compactFighterPayload(myFighter),
    });
  };

  const handleLeaveRoom = () => {
    if (socketRef.current) socketRef.current.emit('room:leave');
    setActiveRoom(null);
    setMySlot(null);
    setMessages([]);
  };

  const copyRoomInvite = () => {
    if (!activeRoom) return;
    const basePath = window.location.pathname || '/';
    const url = `${window.location.origin}${basePath}?room=${activeRoom.id}`;
    navigator.clipboard?.writeText(activeRoom.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    setMessages((prev) => [...prev, { sender: 'SYSTEM', text: `Copied ID ${activeRoom.id} (or share ${url})`, t: Date.now() }]);
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatText.trim() || !socketRef.current || !activeRoom) return;
    socketRef.current.emit('room:chat', { sender: playerName || 'Warrior', text: chatText.trim() });
    setChatText('');
  };

  const meObj = activeRoom?.players.find((p) => p.socketId === socketRef.current?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="font-display text-2xl text-sku-gold text-stroke sm:text-3xl">
              Online 1v1 Room Lobby
            </h1>
            <p className="text-xs text-white/70">
              Create a FightKaro-style Room ID and share it with your friend to battle live!
            </p>
          </div>
        </div>
        <div
          className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${
            connected
              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
              : 'border-red-400/60 bg-red-500/15 text-red-300'
          }`}
        >
          {connected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          {connected ? 'Server Online' : 'Server Offline'}
        </div>
      </div>

      {connError && (
        <div className="mb-4 rounded-xl border-2 border-amber-400/60 bg-amber-500/15 p-3 text-xs font-semibold text-amber-200">
          {connError}
          <div className="mt-1 font-mono text-[11px] text-white">
            Terminal: <code>npm run dev:all</code> (starts Vite on :5173 + Socket.IO server on :3001)
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 rounded-xl border-2 border-red-500/60 bg-red-500/15 p-3 text-xs font-bold text-red-200">
          {errorMsg}
        </div>
      )}

      {!activeRoom ? (
        <div className="grid gap-5 md:grid-cols-2">
          {/* Create Room Card */}
          <div className="card-arcade p-5">
            <h2 className="font-display text-xl text-sku-gold">Create New Room</h2>
            <p className="mt-1 text-xs text-white/70">
              Host chooses the SKUCET arena & sends the generated <code className="text-cyan-300">SKU-XXXX</code> code to a friend.
            </p>
            <label className="mt-4 block text-xs font-bold uppercase text-white/70">Your Display Name</label>
            <input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g., Raju"
              className="mt-1 w-full rounded-xl border-2 border-white/15 bg-sku-ink px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-sku-gold"
            />
            <label className="mt-4 block text-xs font-bold uppercase text-white/70">Your Arena</label>
            <select
              value={selectedThemeId}
              onChange={(e) => setSelectedThemeId(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-white/15 bg-sku-ink px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-sku-gold"
            >
              {cms.themes.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <button onClick={handleCreateRoom} className="btn-arcade-gold mt-5 w-full">
              <Flame className="h-4 w-4" /> Create Room ID
            </button>
          </div>

          {/* Join Room Card */}
          <div className="card-arcade p-5">
            <h2 className="font-display text-xl text-cyan-300">Join Friend’s Room</h2>
            <p className="mt-1 text-xs text-white/70">
              Paste the Room ID shared by your friend to jump straight into their lobby.
            </p>
            <label className="mt-4 block text-xs font-bold uppercase text-white/70">Room ID</label>
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="SKU-4821"
              className="mt-1 w-full rounded-xl border-2 border-white/15 bg-sku-ink px-3.5 py-2.5 font-display text-lg uppercase tracking-widest text-cyan-300 outline-none focus:border-cyan-400"
            />
            <button onClick={() => handleJoinRoom()} className="btn-arcade-cyan mt-5 w-full">
              <Users className="h-4 w-4" /> Join Room
            </button>

            {publicRooms.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-white/55">
                  Open Waiting Rooms
                </div>
                <div className="space-y-1.5">
                  {publicRooms.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleJoinRoom(r.id)}
                      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-sku-ink/70 px-3 py-2 text-xs hover:border-cyan-400"
                    >
                      <span className="font-display text-cyan-300">{r.id}</span>
                      <span className="text-white/75">Host: {r.hostName}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Active Room Lobby */
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {/* Room Header */}
            <div className="card-arcade flex flex-wrap items-center justify-between gap-3 border-sku-gold p-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  Share This Room ID With Your Friend
                </div>
                <div className="font-display text-3xl tracking-widest text-sku-gold text-stroke">
                  {activeRoom.id}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={copyRoomInvite} className="btn-arcade-cyan py-2 text-xs">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy ID'}
                </button>
                <button onClick={handleLeaveRoom} className="btn-arcade-dark py-2 text-xs">
                  Leave
                </button>
              </div>
            </div>

            {/* Players Slots */}
            <div className="grid gap-3 sm:grid-cols-2">
              {[0, 1].map((slot) => {
                const pl = activeRoom.players.find((p) => p.slot === slot);
                const f = pl?.fighterPayload || cms.fighters.find((x) => x.id === pl?.fighterId);
                return (
                  <div
                    key={slot}
                    className={`card-arcade p-4 ${
                      pl?.ready ? 'border-emerald-400' : slot === 0 ? 'border-sku-gold/60' : 'border-cyan-400/50'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase">
                      <span className={slot === 0 ? 'text-sku-gold' : 'text-cyan-300'}>
                        {slot === 0 ? 'P1 • Host' : 'P2 • Challenger'}
                      </span>
                      {pl && (
                        <span className={pl.ready ? 'rounded bg-emerald-400 px-2 py-0.5 text-black' : 'text-white/50'}>
                          {pl.ready ? 'READY' : 'PICKING'}
                        </span>
                      )}
                    </div>
                    {pl && f ? (
                      <div className="flex items-center gap-3">
                        <FighterAvatar fighter={f} size="lg" />
                        <div className="min-w-0">
                          <div className="truncate font-display text-lg text-white">{pl.name}</div>
                          <div className="truncate text-xs font-bold text-sku-gold">{f.name}</div>
                          <div className="truncate text-[10px] text-white/60">{f.dept}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-5 text-center text-xs font-bold text-white/50">
                        Waiting for friend to join room <span className="text-cyan-300">{activeRoom.id}</span>...
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pick your fighter */}
            <div className="card-arcade p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-white/80">Pick Your Warrior</span>
                {mySlot === 0 && (
                  <select
                    value={selectedThemeId}
                    onChange={(e) => {
                      const t = cms.themes.find((x) => x.id === e.target.value);
                      if (t) handleSelectTheme(t);
                    }}
                    className="rounded-lg border border-white/20 bg-sku-ink px-2.5 py-1 text-xs font-bold text-sku-gold"
                  >
                    {cms.themes.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {cms.fighters.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleSelectFighter(f)}
                    className={`flex flex-col items-center rounded-xl border-2 p-2 transition-all ${
                      myFighterId === f.id
                        ? 'border-sku-gold bg-amber-500/15'
                        : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                    }`}
                  >
                    <FighterAvatar fighter={f} size="sm" />
                    <span className="mt-1 w-full truncate text-[10px] font-bold">{f.name}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={handleToggleReady}
                className={`${meObj?.ready ? 'btn-arcade-dark border-emerald-400 text-emerald-300' : 'btn-arcade-gold'} mt-4 w-full`}
              >
                <Flame className="h-4 w-4" />
                {meObj?.ready ? 'Ready! Waiting for Opponent...' : 'I’m Ready — Start Match!'}
              </button>
            </div>
          </div>

          {/* Room Chat / Telugu Taunts */}
          <div className="card-arcade flex flex-col p-4 lg:col-span-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-widest text-sku-gold">
              Room Chat & Telugu Taunts
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {['రా చూసుకుందాం!', 'తగ్గేదే లే!', 'రెడీ నా?', 'A-Block రారా!'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    socketRef.current?.emit('room:chat', { sender: playerName || 'Warrior', text: t });
                  }}
                  className="rounded-lg border border-white/15 bg-sku-ink px-2 py-1 font-telugu text-[11px] font-bold text-amber-300 hover:border-sku-gold"
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-sku-ink/80 p-3 text-xs max-h-60 min-h-[160px]">
              {messages.length === 0 ? (
                <div className="text-white/40">Say hi or drop a Telugu taunt while waiting!</div>
              ) : (
                messages.map((m, idx) => (
                  <div key={idx}>
                    <span className="font-bold text-cyan-300">{m.sender}: </span>
                    <span className="font-telugu text-white/90">{m.text}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendChat} className="mt-2 flex gap-2">
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Type message..."
                className="flex-1 rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-xs text-white outline-none focus:border-sku-gold"
              />
              <button type="submit" className="btn-arcade-gold px-3 py-2">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

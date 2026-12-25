import React, { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import HomeScreen from './components/HomeScreen';
import SelectScreen from './components/SelectScreen';
import FightArena from './components/FightArena';
import TournamentScreen from './components/TournamentScreen';
import OnlineLobby from './components/OnlineLobby';
import {
  loadCmsData,
  saveCmsData,
  fetchPublishedGameData,
  loadPlayerProfile,
  savePlayerProfile,
  recordMatchOutcome,
} from './data/storage';
import { soundEngine } from './audio/soundEngine';

export default function App() {
  const [cms, setCms] = useState(() => loadCmsData());
  const [playerProfile, setPlayerProfile] = useState(() => loadPlayerProfile());
  const [view, setView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) return 'online';
    return 'home';
  });
  const [selectInitialMode, setSelectInitialMode] = useState('ai');
  const [matchConfig, setMatchConfig] = useState(null);
  const [matchKey, setMatchKey] = useState(0);
  const [tournamentProgress, setTournamentProgress] = useState({ heroId: '', cleared: 0 });
  const [activeRoom, setActiveRoom] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    fetchPublishedGameData().then((published) => {
      if (published) setCms(published);
    });
  }, []);

  useEffect(() => {
    soundEngine.applySettings(cms.settings);
    document.title = `${cms.settings.gameTitle || 'SKU WARRIORS'} — Anantapur 3D Showdown`;
  }, [cms.settings]);

  const handleToggleSound = () => {
    const nextEnabled = !cms.settings.sfxEnabled;
    const next = {
      ...cms,
      settings: {
        ...cms.settings,
        sfxEnabled: nextEnabled,
        musicEnabled: nextEnabled,
        ttsEnabled: nextEnabled,
      },
    };
    setCms(next);
    saveCmsData(next);
  };

  const handleUnlockOrEquipStyle = (styleObj) => {
    soundEngine.playSfx('ui');
    if (playerProfile.unlockedStyles.includes(styleObj.id)) {
      const next = { ...playerProfile, equippedStyleId: styleObj.id };
      setPlayerProfile(savePlayerProfile(next));
      return;
    }
    if (playerProfile.coins >= styleObj.cost) {
      const next = {
        ...playerProfile,
        coins: playerProfile.coins - styleObj.cost,
        unlockedStyles: [...playerProfile.unlockedStyles, styleObj.id],
        equippedStyleId: styleObj.id,
      };
      setPlayerProfile(savePlayerProfile(next));
    }
  };

  const handleAwardMatch = (outcome) => {
    const { updated, earnedCoins, earnedXp } = recordMatchOutcome(playerProfile, outcome);
    setPlayerProfile(updated);
    return { earnedCoins, earnedXp };
  };

  const handleLaunchDailyMudda = (mudda) => {
    soundEngine.playSfx('ui');
    const p1 = cms.fighters[0];
    const p2 = cms.fighters.find((f) => f.id === mudda.opponentId) || cms.fighters[1] || cms.fighters[0];
    const theme = cms.themes.find((t) => t.id === mudda.themeId) || cms.themes[0];
    setMatchConfig({
      p1,
      p2,
      theme,
      mode: 'daily_mudda',
      aiDifficulty: mudda.aiDifficulty || 'hard',
      modifiers: mudda.modifiers,
      mudda,
    });
    setMatchKey((k) => k + 1);
    setView('fight');
  };

  const handleStartQuickMode = (mode) => {
    setSelectInitialMode(mode);
    setView('select');
  };

  const handleStartMatch = (cfg) => {
    setMatchConfig(cfg);
    setMatchKey((k) => k + 1);
    setView('fight');
  };

  const handleLaunchTournamentStage = (stageCfg) => {
    setMatchConfig({
      ...stageCfg,
      mode: 'tournament',
    });
    setMatchKey((k) => k + 1);
    setView('fight');
  };

  const handleRematch = (result) => {
    if (!matchConfig) return;
    if (matchConfig.mode === 'tournament') {
      if (result.winnerSlot === 0) {
        setTournamentProgress({
          heroId: matchConfig.heroId,
          cleared: Math.max(
            tournamentProgress.heroId === matchConfig.heroId ? tournamentProgress.cleared : 0,
            (matchConfig.stageIndex ?? 0) + 1
          ),
        });
      }
      setView('tournament');
      return;
    }
    if (matchConfig.mode === 'online_host' || matchConfig.mode === 'online_guest') {
      socketRef.current?.emit('room:rematch');
      setView('online');
      return;
    }
    setMatchKey((k) => k + 1);
  };

  const handleExitFight = () => {
    if (matchConfig?.mode === 'online_host' || matchConfig?.mode === 'online_guest') {
      socketRef.current?.emit('room:rematch');
      setView('online');
    } else if (matchConfig?.mode === 'tournament') {
      setView('tournament');
    } else if (matchConfig?.mode === 'daily_mudda') {
      setView('home');
    } else {
      setView('select');
    }
  };

  const navigate = (nextView) => {
    soundEngine.playSfx('ui');
    setView(nextView);
  };

  return (
    <div className="flex min-h-screen flex-col bg-sku-ink text-white">
      <Navbar
        view={view}
        onNavigate={navigate}
        gameTitle={cms.settings.gameTitle}
        sfxEnabled={cms.settings.sfxEnabled}
        onToggleSound={handleToggleSound}
        roomCode={activeRoom?.id}
        playerProfile={playerProfile}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomeScreen
            cms={cms}
            playerProfile={playerProfile}
            onUnlockOrEquipStyle={handleUnlockOrEquipStyle}
            onLaunchDailyMudda={handleLaunchDailyMudda}
            onStartQuickMode={handleStartQuickMode}
            onNavigate={navigate}
          />
        )}

        {view === 'select' && (
          <SelectScreen
            cms={cms}
            initialMode={selectInitialMode}
            onBack={() => navigate('home')}
            onStartMatch={handleStartMatch}
          />
        )}

        {view === 'tournament' && (
          <TournamentScreen
            cms={cms}
            progress={tournamentProgress}
            onBack={() => navigate('home')}
            onLaunchStage={handleLaunchTournamentStage}
          />
        )}

        {view === 'online' && (
          <OnlineLobby
            cms={cms}
            socketRef={socketRef}
            activeRoom={activeRoom}
            setActiveRoom={setActiveRoom}
            onBack={() => navigate('home')}
            onMatchStart={(cfg) => {
              setMatchConfig(cfg);
              setMatchKey((k) => k + 1);
              setView('fight');
            }}
          />
        )}

        {view === 'fight' && matchConfig && (
          <FightArena
            key={matchKey}
            cms={cms}
            matchConfig={matchConfig}
            playerProfile={playerProfile}
            onAwardMatch={handleAwardMatch}
            socket={socketRef.current}
            roomCode={activeRoom?.id}
            onExit={handleExitFight}
            onRematch={handleRematch}
          />
        )}
      </main>
    </div>
  );
}

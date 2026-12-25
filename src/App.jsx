import React, { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import HomeScreen from './components/HomeScreen';
import SelectScreen from './components/SelectScreen';
import FightArena from './components/FightArena';
import TournamentScreen from './components/TournamentScreen';
import OnlineLobby from './components/OnlineLobby';
import CmsStudio from './components/CmsStudio';
import { loadCmsData, saveCmsData, resetCmsData } from './data/storage';
import { soundEngine } from './audio/soundEngine';

export default function App() {
  const [cms, setCms] = useState(() => loadCmsData());
  const [view, setView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) return 'online';
    if (window.location.hash === '#/cms') return 'cms';
    return 'home';
  });
  const [selectInitialMode, setSelectInitialMode] = useState('ai');
  const [matchConfig, setMatchConfig] = useState(null);
  const [matchKey, setMatchKey] = useState(0);
  const [tournamentProgress, setTournamentProgress] = useState({ heroId: '', cleared: 0 });
  const [activeRoom, setActiveRoom] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    soundEngine.applySettings(cms.settings);
    document.title = `${cms.settings.gameTitle || 'SKU WARRIORS'} — SKUCET Anantapur`;
  }, [cms.settings]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#/cms') setView('cms');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleUpdateCms = (next) => {
    setCms(next);
    return saveCmsData(next);
  };

  const handleResetCms = () => {
    const fresh = resetCmsData();
    setCms(fresh);
  };

  const handleToggleSound = () => {
    const nextEnabled = !cms.settings.sfxEnabled;
    handleUpdateCms({
      ...cms,
      settings: {
        ...cms.settings,
        sfxEnabled: nextEnabled,
        musicEnabled: nextEnabled,
        ttsEnabled: nextEnabled,
      },
    });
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
    } else {
      setView('select');
    }
  };

  const navigate = (nextView) => {
    soundEngine.playSfx('ui');
    if (nextView === 'cms') window.location.hash = '#/cms';
    else if (window.location.hash === '#/cms') window.location.hash = '';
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
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomeScreen
            cms={cms}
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

        {view === 'cms' && (
          <CmsStudio
            cms={cms}
            onUpdateCms={handleUpdateCms}
            onResetCms={handleResetCms}
            onBack={() => navigate('home')}
          />
        )}

        {view === 'fight' && matchConfig && (
          <FightArena
            key={matchKey}
            cms={cms}
            matchConfig={matchConfig}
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

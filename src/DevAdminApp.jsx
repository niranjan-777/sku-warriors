import React, { useEffect, useState } from 'react';
import DevStudioGate from './components/DevStudioGate';
import CmsStudio from './components/CmsStudio';
import {
  loadCmsData,
  saveCmsData,
  resetCmsData,
  fetchPublishedGameData,
  isDevSessionUnlocked,
  lockDevSession,
} from './data/storage';
import { soundEngine } from './audio/soundEngine';

export default function DevAdminApp() {
  const [cms, setCms] = useState(() => loadCmsData());
  const [unlocked, setUnlocked] = useState(() => isDevSessionUnlocked());

  useEffect(() => {
    fetchPublishedGameData().then((published) => {
      if (published) setCms(published);
    });
  }, []);

  useEffect(() => {
    soundEngine.applySettings(cms.settings);
  }, [cms.settings]);

  const handleUpdateCms = (next) => {
    setCms(next);
    return saveCmsData(next);
  };

  const handleResetCms = () => {
    const fresh = resetCmsData();
    setCms(fresh);
  };

  const openPublicGame = () => {
    window.location.href = './index.html';
  };

  return (
    <div className="min-h-screen bg-sku-ink text-white bg-grid-arcade">
      {unlocked ? (
        <CmsStudio
          cms={cms}
          onUpdateCms={handleUpdateCms}
          onResetCms={handleResetCms}
          onLockDev={() => {
            lockDevSession();
            setUnlocked(false);
          }}
          onBack={openPublicGame}
        />
      ) : (
        <DevStudioGate
          expectedPasscode={cms.settings.devPasscode || 'SKU777'}
          onUnlocked={() => setUnlocked(true)}
          onBack={openPublicGame}
        />
      )}
    </div>
  );
}

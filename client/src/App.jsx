import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { api } from './lib/api.js';
import Navbar from './components/Navbar.jsx';
import LandingView from './components/LandingView.jsx';
import OnboardingView from './components/OnboardingView.jsx';
import DashboardView from './components/DashboardView.jsx';
import WorkspaceView from './components/WorkspaceView.jsx';
import ConnectDotsModal from './components/ConnectDotsModal.jsx';
import TasteTuneModal from './components/TasteTuneModal.jsx';
import DbStatusModal from './components/DbStatusModal.jsx';
import AuthModal from './components/AuthModal.jsx';

const STORAGE_KEY = 'kismatlab_user_id';
const EASE = [0.22, 1, 0.36, 1];

export default function App() {
  const [health, setHealth] = useState(null);
  const [healthRefreshing, setHealthRefreshing] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [restoring, setRestoring] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [bannerError, setBannerError] = useState('');

  const [dotsMatch, setDotsMatch] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [tasteTuneOpen, setTasteTuneOpen] = useState(false);

  const refreshHealth = async () => {
    setHealthRefreshing(true);
    try {
      const h = await api.getHealth();
      setHealth(h);
    } catch {
      setHealth({ ok: false });
    } finally {
      setHealthRefreshing(false);
    }
  };

  useEffect(() => {
    refreshHealth();

    const token = api.getAuthToken();
    if (token) {
      api
        .getMe()
        .then((res) => {
          if (res.user) {
            setUser(res.user);
            localStorage.setItem(STORAGE_KEY, res.user.id);
            setView(res.user.profileCompleted === false ? 'onboarding' : 'dashboard');
          }
        })
        .catch(() => {
          api.setAuthToken('');
          localStorage.removeItem(STORAGE_KEY);
        })
        .finally(() => setRestoring(false));
      return;
    }

    const savedId = localStorage.getItem(STORAGE_KEY);
    if (!savedId) {
      setRestoring(false);
      return;
    }
    api
      .getUser(savedId)
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          setView(res.user.profileCompleted === false ? 'onboarding' : 'dashboard');
        }
      })
      .catch(() => localStorage.removeItem(STORAGE_KEY))
      .finally(() => setRestoring(false));
  }, []);

  const signInUser = (u, token) => {
    if (token) api.setAuthToken(token);
    setUser(u);
    localStorage.setItem(STORAGE_KEY, u.id);
    setBannerError('');
    setAuthModalOpen(false);
    setView(u.profileCompleted === false ? 'onboarding' : 'dashboard');
    refreshHealth();
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setBannerError('');
    try {
      const res = await api.demoLogin();
      signInUser(res.user, res.token);
    } catch (err) {
      setBannerError(err.message);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSignOut = () => {
    api.logoutAuth().catch(() => {});
    api.setAuthToken('');
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setActiveMatch(null);
    setDotsMatch(null);
    setView('landing');
  };

  const handleDotsUnlocked = (matchId) => {
    const unlockedMatch =
      dotsMatch && dotsMatch.matchId === matchId
        ? { ...dotsMatch, dotsUnlocked: true, status: 'active' }
        : dotsMatch;
    setDotsMatch(null);
    if (unlockedMatch) {
      setActiveMatch(unlockedMatch);
      setView('workspace');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0B0D] text-[#F5F5F0]">
        <Navbar
          user={user}
          view={view}
          health={health}
          demoLoading={demoLoading}
          onGoHome={() => setView(user ? (user.profileCompleted === false ? 'onboarding' : 'dashboard') : 'landing')}
          onGoDashboard={() => user && setView('dashboard')}
          onOpenAuth={handleOpenAuth}
          onDemoLogin={handleDemoLogin}
          onOpenTasteTune={() => setTasteTuneOpen(true)}
          onOpenDbStatus={() => {
            setDbModalOpen(true);
            refreshHealth();
          }}
          onSignOut={handleSignOut}
        />

        {bannerError && (
          <div className="mx-auto mt-4 max-w-4xl px-4">
            <div className="rounded-2xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-2.5 text-xs font-medium text-[#FF6B84]">
              {bannerError}
            </div>
          </div>
        )}

        {restoring ? (
          <div className="flex min-h-[60vh] items-center justify-center font-mono text-xs text-zinc-500">
            RESTORING SESSION…
          </div>
        ) : (
          <main className="pb-12">
            <AnimatePresence mode="wait">
              {view === 'landing' && (
                <motion.div
                  key="landing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <LandingView
                    onStartOnboarding={() => handleOpenAuth('register')}
                    onDemoLogin={handleDemoLogin}
                    demoLoading={demoLoading}
                  />
                </motion.div>
              )}

              {view === 'onboarding' && (
                <motion.div
                  key="onboarding"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <OnboardingView
                    authUser={user}
                    onComplete={(u) => signInUser({ ...u, profileCompleted: true })}
                    onBack={() => (user ? handleSignOut() : setView('landing'))}
                  />
                </motion.div>
              )}

              {view === 'dashboard' && user && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <DashboardView
                    user={user}
                    onUserUpdate={setUser}
                    onUnlockDots={(m) => setDotsMatch(m)}
                    onOpenWorkspace={(m) => {
                      setActiveMatch(m);
                      setView('workspace');
                    }}
                    onOpenTasteTune={() => setTasteTuneOpen(true)}
                  />
                </motion.div>
              )}

              {view === 'workspace' && user && activeMatch && (
                <motion.div
                  key={`workspace-${activeMatch.matchId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <WorkspaceView
                    match={activeMatch}
                    user={user}
                    onBack={() => setView('dashboard')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        )}

        {dotsMatch && user && (
          <ConnectDotsModal
            match={dotsMatch}
            user={user}
            onClose={() => setDotsMatch(null)}
            onUnlocked={handleDotsUnlocked}
          />
        )}

        {tasteTuneOpen && user && (
          <TasteTuneModal
            user={user}
            onClose={() => setTasteTuneOpen(false)}
            onSaved={(updated) => setUser(updated)}
          />
        )}

        <AuthModal
          open={authModalOpen}
          initialMode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={({ token, user: authedUser }) => signInUser(authedUser, token)}
          onDemoLogin={handleDemoLogin}
        />

        <DbStatusModal
          open={dbModalOpen}
          health={health}
          refreshing={healthRefreshing}
          onRefresh={refreshHealth}
          onClose={() => setDbModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

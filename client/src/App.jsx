import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { api } from './lib/api.js';
import Navbar from './components/Navbar.jsx';
import LandingView from './components/LandingView.jsx';
import OnboardingView from './components/OnboardingView.jsx';
import AppShell from './components/AppShell.jsx';
import DiscoverView from './components/DiscoverView.jsx';
import ChatsView from './components/ChatsView.jsx';
import RadarView from './components/RadarView.jsx';
import PassesView from './components/PassesView.jsx';
import ProfileView from './components/ProfileView.jsx';
import ConnectDotsModal from './components/ConnectDotsModal.jsx';
import DbStatusModal from './components/DbStatusModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import QrPassModal from './components/QrPassModal.jsx';

const STORAGE_KEY = 'kismatlab_user_id';
const EASE = [0.22, 1, 0.36, 1];

export default function App() {
  const [health, setHealth] = useState(null);
  const [healthRefreshing, setHealthRefreshing] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing'); // 'landing' | 'onboarding' | 'app'
  const [activeTab, setActiveTab] = useState('discover'); // 'discover' | 'chats' | 'radar' | 'passes' | 'profile'
  const [restoring, setRestoring] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [bannerError, setBannerError] = useState('');

  // Shared workspace state across taskbar views
  const [radius, setRadius] = useState(35);
  const [matchData, setMatchData] = useState(null);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState('');

  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [activeMatch, setActiveMatch] = useState(null);
  const [dotsMatch, setDotsMatch] = useState(null);
  const [activeQrPass, setActiveQrPass] = useState(null);

  const refreshHealth = useCallback(async () => {
    setHealthRefreshing(true);
    try {
      const h = await api.getHealth();
      setHealth(h);
    } catch {
      setHealth({ ok: false });
    } finally {
      setHealthRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth();

    const token = api.getAuthToken();
    if (token) {
      api
        .getMe()
        .then((res) => {
          if (res.user) {
            setUser(res.user);
            setRadius(res.user.matchRadiusKm || 35);
            localStorage.setItem(STORAGE_KEY, res.user.id);
            setView(res.user.profileCompleted === false ? 'onboarding' : 'app');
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
          setRadius(res.user.matchRadiusKm || 35);
          setView(res.user.profileCompleted === false ? 'onboarding' : 'app');
        }
      })
      .catch(() => localStorage.removeItem(STORAGE_KEY))
      .finally(() => setRestoring(false));
  }, [refreshHealth]);

  const userKey = user
    ? `${user.id}:${user.age}:${user.gender}:${user.preferredGender}:${user.city}:${(
        user.tasteVector || []
      ).join(',')}`
    : '';

  const loadMatches = useCallback(
    async (targetRadius) => {
      if (!user || user.profileCompleted === false) return;
      setMatchesLoading(true);
      setMatchesError('');
      try {
        const res = await api.getMatches(user.id, targetRadius);
        setMatchData(res);
        if (res.user && res.user.matchRadiusKm !== user.matchRadiusKm) {
          setUser(res.user);
        }
      } catch (err) {
        setMatchesError(err.message);
      } finally {
        setMatchesLoading(false);
      }
    },
    [userKey],
  );

  const loadChats = useCallback(async () => {
    if (!user || user.profileCompleted === false) return;
    setChatsLoading(true);
    try {
      const res = await api.getUserChats(user.id);
      setChats(res.chats || []);
    } catch {
      // keep existing chats if transient
    } finally {
      setChatsLoading(false);
    }
  }, [user?.id, user?.profileCompleted]);

  const loadBookings = useCallback(async () => {
    if (!user || user.profileCompleted === false) return;
    setBookingsLoading(true);
    try {
      const res = await api.getUserBookings(user.id);
      setBookings(res.bookings || []);
    } catch {
      // ignore transient
    } finally {
      setBookingsLoading(false);
    }
  }, [user?.id, user?.profileCompleted]);

  useEffect(() => {
    if (view === 'app' && user && user.profileCompleted !== false) {
      loadMatches(radius);
    }
  }, [view, loadMatches, radius]);

  useEffect(() => {
    if (view === 'app' && user && user.profileCompleted !== false) {
      loadChats();
      loadBookings();
    }
  }, [view, loadChats, loadBookings]);

  const signInUser = (u, token) => {
    if (token) api.setAuthToken(token);
    setUser(u);
    setRadius(u.matchRadiusKm || 35);
    setActiveMatch(null);
    setActiveTab('discover');
    localStorage.setItem(STORAGE_KEY, u.id);
    setBannerError('');
    setAuthModalOpen(false);
    setView(u.profileCompleted === false ? 'onboarding' : 'app');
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
    setMatchData(null);
    setChats([]);
    setBookings([]);
    setActiveMatch(null);
    setDotsMatch(null);
    setActiveQrPass(null);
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
      setActiveTab('chats');
    }
    loadMatches(radius);
    loadChats();
  };

  const handleOpenChatFromMatch = (m) => {
    setActiveMatch(m);
    setActiveTab('chats');
  };

  const handleOpenChatByMatchId = (matchId) => {
    const found =
      chats.find((c) => c.matchId === matchId) ||
      matchData?.matches?.find((m) => m.matchId === matchId);
    if (found) setActiveMatch(found);
    setActiveTab('chats');
  };

  const handleProfileSaved = (updatedUser) => {
    setUser(updatedUser);
    if (updatedUser.matchRadiusKm) setRadius(updatedUser.matchRadiusKm);
    loadMatches(updatedUser.matchRadiusKm || radius);
    loadChats();
  };

  const handleRadiusChange = (nextKm) => {
    setRadius(nextKm);
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const passesBadgeCount = confirmedCount > 0 ? confirmedCount : bookings.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0B0D] text-[#F5F5F0]">
        {restoring ? (
          <div className="flex min-h-screen items-center justify-center text-xs text-zinc-500">
            Restoring session…
          </div>
        ) : view === 'app' && user ? (
          <AppShell
            user={user}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            chatsCount={chats.length}
            passesCount={passesBadgeCount}
            health={health}
            wide={activeTab === 'chats'}
            onOpenDbStatus={() => {
              setDbModalOpen(true);
              refreshHealth();
            }}
            onSignOut={handleSignOut}
          >
            {bannerError && (
              <div className="mb-5 rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-2.5 text-xs font-medium text-[#FF6B84]">
                {bannerError}
              </div>
            )}

            <AnimatePresence mode="wait">
              {activeTab === 'discover' && (
                <motion.div
                  key="tab-discover"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <DiscoverView
                    user={user}
                    radius={radius}
                    onRadiusChange={handleRadiusChange}
                    matchData={matchData}
                    loading={matchesLoading}
                    error={matchesError}
                    onRefresh={() => loadMatches(radius)}
                    onUnlockDots={(m) => setDotsMatch(m)}
                    onOpenChat={handleOpenChatFromMatch}
                    onOpenRadar={() => setActiveTab('radar')}
                    onOpenProfile={() => setActiveTab('profile')}
                  />
                </motion.div>
              )}

              {activeTab === 'chats' && (
                <motion.div
                  key="tab-chats"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <ChatsView
                    user={user}
                    chats={chats}
                    loading={chatsLoading}
                    activeMatch={activeMatch}
                    onSelectMatch={setActiveMatch}
                    onOpenDiscover={() => setActiveTab('discover')}
                    onRefreshChats={loadChats}
                    onRefreshBookings={loadBookings}
                  />
                </motion.div>
              )}

              {activeTab === 'radar' && (
                <motion.div
                  key="tab-radar"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <RadarView
                    user={user}
                    radius={radius}
                    onRadiusChange={handleRadiusChange}
                    matchData={matchData}
                    onUnlockDots={(m) => setDotsMatch(m)}
                    onOpenChat={handleOpenChatFromMatch}
                  />
                </motion.div>
              )}

              {activeTab === 'passes' && (
                <motion.div
                  key="tab-passes"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <PassesView
                    bookings={bookings}
                    loading={bookingsLoading}
                    onOpenChatByMatchId={handleOpenChatByMatchId}
                    onViewQrPass={setActiveQrPass}
                    onOpenDiscover={() => setActiveTab('discover')}
                    onOpenChats={() => setActiveTab('chats')}
                    hasChats={chats.length > 0}
                  />
                </motion.div>
              )}

              {activeTab === 'profile' && (
                <motion.div
                  key="tab-profile"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <ProfileView
                    user={user}
                    onSaved={handleProfileSaved}
                    onOpenDbStatus={() => {
                      setDbModalOpen(true);
                      refreshHealth();
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </AppShell>
        ) : (
          <>
            <Navbar
              user={user}
              view={view}
              health={health}
              demoLoading={demoLoading}
              onGoHome={() => setView(user ? (user.profileCompleted === false ? 'onboarding' : 'app') : 'landing')}
              onGoDashboard={() => user && setView('app')}
              onOpenAuth={handleOpenAuth}
              onDemoLogin={handleDemoLogin}
              onOpenTasteTune={() => {}}
              onOpenDbStatus={() => {
                setDbModalOpen(true);
                refreshHealth();
              }}
              onSignOut={handleSignOut}
            />

            {bannerError && (
              <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
                <div className="rounded-xl border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-2.5 text-xs font-medium text-[#FF6B84]">
                  {bannerError}
                </div>
              </div>
            )}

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
              </AnimatePresence>
            </main>
          </>
        )}

        {dotsMatch && user && (
          <ConnectDotsModal
            match={dotsMatch}
            user={user}
            onClose={() => setDotsMatch(null)}
            onUnlocked={handleDotsUnlocked}
          />
        )}

        <QrPassModal pass={activeQrPass} onClose={() => setActiveQrPass(null)} />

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

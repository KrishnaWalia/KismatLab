import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, CalendarPlus, MessageCircle, Waypoints } from 'lucide-react';
import { api } from '../lib/api.js';
import { avatarTone, initialsOf } from '../lib/avatar.js';
import { getSocket } from '../lib/socket.js';
import CompatibilityPanel from './CompatibilityPanel.jsx';
import ChatPanel from './ChatPanel.jsx';
import DateTripDrawer from './DateTripDrawer.jsx';
import QrPassModal from './QrPassModal.jsx';

export default function WorkspaceView({
  match,
  user,
  onBack,
  embedded = false,
  onMessageChange,
  onBookingChange,
}) {
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [reportError, setReportError] = useState('');

  const [paneTab, setPaneTab] = useState('chat');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState('deals');
  const [activeQrPass, setActiveQrPass] = useState(null);
  const [externalMessage, setExternalMessage] = useState(null);

  useEffect(() => {
    setPaneTab('chat');
  }, [match.matchId]);

  useEffect(() => {
    let alive = true;
    setReportLoading(true);
    setReportError('');
    api
      .getReport(match.matchId, user.id)
      .then((res) => alive && setReport(res))
      .catch((err) => alive && setReportError(err.message))
      .finally(() => alive && setReportLoading(false));
    return () => {
      alive = false;
    };
  }, [match.matchId, user.id, user.tasteVector]);

  const partner = report?.partner || match.profile;
  const partnerName = partner?.name || 'Match';

  const openPlanner = (mode = 'deals') => {
    setDrawerMode(mode);
    setDrawerOpen(true);
  };

  const emitWithAck = (event, payload) =>
    new Promise((resolve, reject) => {
      const socket = getSocket();
      if (!socket.connected) {
        reject(new Error('socket_offline'));
        return;
      }
      socket.emit(event, payload, (ack) => {
        if (ack?.ok) resolve(ack.message);
        else reject(new Error(ack?.error || `${event} failed`));
      });
    });

  const handleProposeDate = async (restaurantId, scheduledTime) => {
    let msg;
    try {
      msg = await emitWithAck('propose_date_card', {
        matchId: match.matchId,
        senderId: user.id,
        restaurantId,
        scheduledTime,
      });
    } catch {
      const res = await api.proposeDate(match.matchId, {
        senderId: user.id,
        restaurantId,
        scheduledTime,
      });
      msg = res.message;
    }
    if (msg) {
      setExternalMessage(msg);
      onMessageChange?.(msg);
      onBookingChange?.(msg);
    }
    setPaneTab('chat');
  };

  const handleSendPlan = async (content, metadata) => {
    let msg;
    try {
      msg = await emitWithAck('send_message', {
        matchId: match.matchId,
        senderId: user.id,
        content,
        messageType: 'trip_plan',
        metadata,
      });
    } catch {
      const res = await api.sendMessage(match.matchId, {
        senderId: user.id,
        content,
        messageType: 'trip_plan',
        metadata,
      });
      msg = res.message;
    }
    if (msg) {
      setExternalMessage(msg);
      onMessageChange?.(msg);
    }
    setPaneTab('chat');
  };

  return (
    <div className={embedded ? '' : 'mx-auto max-w-6xl px-4 py-6 sm:px-6'}>
      {/* Unified Workspace Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121215] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#F5F5F0] transition hover:border-white/25 ${
                embedded ? 'lg:hidden' : ''
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {embedded ? 'Threads' : 'Matches'}
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white ${avatarTone(
                partnerName,
              )}`}
            >
              {initialsOf(partnerName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-extrabold text-[#F5F5F0]">
                  {partnerName}
                  {partner?.age ? `, ${partner.age}` : ''}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/25 bg-[#CCFF00]/10 px-2 py-0.5 text-[10px] font-semibold text-[#CCFF00]">
                  <Waypoints className="h-3 w-3" />
                  Synced
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                {partner?.city || 'Tricity'} ·{' '}
                <span className="font-mono text-zinc-300">{match.distanceKm} km</span> ·{' '}
                <span className="font-mono font-semibold text-[#CCFF00]">
                  {match.compatibility}% Sync
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Embedded mode switches cleanly between Live Chat & Compatibility */}
          {embedded && (
            <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] p-1">
              {[
                { id: 'chat', label: 'Live Chat', icon: MessageCircle },
                { id: 'report', label: 'Compatibility', icon: BarChart3 },
              ].map((t) => {
                const active = paneTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPaneTab(t.id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active ? 'text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="embeddedWsTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-lg bg-[#F5F5F0]"
                      />
                    )}
                    <t.icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0B0B0D] p-1">
            <button
              type="button"
              onClick={() => openPlanner('deals')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#CCFF00] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] transition hover:bg-[#d9ff33]"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Midpoint Deals
            </button>
            <button
              type="button"
              onClick={() => openPlanner('weekend')}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              48h Weekend
            </button>
            <button
              type="button"
              onClick={() => openPlanner('trip')}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              Dream Trip
            </button>
          </div>
        </div>
      </div>

      {embedded ? (
        paneTab === 'report' ? (
          <CompatibilityPanel
            report={report}
            loading={reportLoading}
            error={reportError}
            onOpenPlanner={openPlanner}
          />
        ) : (
          <ChatPanel
            matchId={match.matchId}
            user={user}
            partner={partner}
            externalMessage={externalMessage}
            onOpenPlanner={openPlanner}
            onViewQrPass={setActiveQrPass}
            onMessageChange={onMessageChange}
            onBookingChange={onBookingChange}
          />
        )
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.07] bg-[#121215] p-1 lg:hidden">
            {[
              { id: 'report', label: 'Compatibility', icon: BarChart3 },
              { id: 'chat', label: 'Chat & Dates', icon: MessageCircle },
            ].map((tab) => {
              const active = paneTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPaneTab(tab.id)}
                  className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                    active ? 'text-[#0B0B0D]' : 'text-zinc-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="wsMobileTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[#F5F5F0]"
                    />
                  )}
                  <tab.icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className={`lg:col-span-5 ${paneTab === 'report' ? 'block' : 'hidden lg:block'}`}>
              <CompatibilityPanel
                report={report}
                loading={reportLoading}
                error={reportError}
                onOpenPlanner={openPlanner}
              />
            </div>

            <div
              className={`lg:sticky lg:top-20 lg:col-span-7 ${
                paneTab === 'chat' ? 'block' : 'hidden lg:block'
              }`}
            >
              <ChatPanel
                matchId={match.matchId}
                user={user}
                partner={partner}
                externalMessage={externalMessage}
                onOpenPlanner={openPlanner}
                onViewQrPass={setActiveQrPass}
                onMessageChange={onMessageChange}
                onBookingChange={onBookingChange}
              />
            </div>
          </div>
        </>
      )}

      <DateTripDrawer
        open={drawerOpen}
        initialMode={drawerMode}
        matchId={match.matchId}
        user={user}
        partnerName={partnerName}
        onClose={() => setDrawerOpen(false)}
        onProposeDate={handleProposeDate}
        onSendPlan={handleSendPlan}
      />

      <QrPassModal pass={activeQrPass} onClose={() => setActiveQrPass(null)} />
    </div>
  );
}

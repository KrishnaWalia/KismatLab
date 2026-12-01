import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, CalendarPlus, MessageCircle, Waypoints } from 'lucide-react';
import { api } from '../lib/api.js';
import { getSocket } from '../lib/socket.js';
import CompatibilityPanel from './CompatibilityPanel.jsx';
import ChatPanel from './ChatPanel.jsx';
import DateTripDrawer from './DateTripDrawer.jsx';
import QrPassModal from './QrPassModal.jsx';

export default function WorkspaceView({ match, user, onBack }) {
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [reportError, setReportError] = useState('');

  const [mobileTab, setMobileTab] = useState('chat');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState('deals');
  const [activeQrPass, setActiveQrPass] = useState(null);
  const [externalMessage, setExternalMessage] = useState(null);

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
    if (msg) setExternalMessage(msg);
    setMobileTab('chat');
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
    if (msg) setExternalMessage(msg);
    setMobileTab('chat');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#141417] px-4 py-2 text-xs font-bold text-[#F5F5F0] transition hover:border-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Matches
          </button>

          <motion.span
            layoutId="constellation-hero"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3 py-1.5 font-mono text-[10px] font-bold text-[#CCFF00]"
          >
            <Waypoints className="h-3.5 w-3.5" />
            CONSTELLATION UNLOCKED
          </motion.span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openPlanner('deals')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-4 py-2 text-xs font-extrabold text-[#0B0B0D] transition hover:bg-[#d9ff33]"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Midpoint Deals
          </button>
          <button
            type="button"
            onClick={() => openPlanner('weekend')}
            className="rounded-full border border-white/[0.12] bg-[#141417] px-3.5 py-2 text-xs font-bold text-[#F5F5F0] transition hover:border-white/25"
          >
            48h Weekend
          </button>
          <button
            type="button"
            onClick={() => openPlanner('trip')}
            className="rounded-full border border-white/[0.12] bg-[#141417] px-3.5 py-2 text-xs font-bold text-[#F5F5F0] transition hover:border-white/25"
          >
            Dream Trip
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.08] bg-[#141417] p-1 lg:hidden">
        {[
          { id: 'report', label: 'Telemetry Scope', icon: BarChart3 },
          { id: 'chat', label: 'Live Chat & Dates', icon: MessageCircle },
        ].map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileTab(tab.id)}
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
        <div className={`lg:col-span-5 ${mobileTab === 'report' ? 'block' : 'hidden lg:block'}`}>
          <CompatibilityPanel
            report={report}
            loading={reportLoading}
            error={reportError}
            onOpenPlanner={openPlanner}
          />
        </div>

        <div
          className={`lg:sticky lg:top-20 lg:col-span-7 ${
            mobileTab === 'chat' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ChatPanel
            matchId={match.matchId}
            user={user}
            partner={partner}
            externalMessage={externalMessage}
            onOpenPlanner={openPlanner}
            onViewQrPass={setActiveQrPass}
          />
        </div>
      </div>

      <DateTripDrawer
        open={drawerOpen}
        initialMode={drawerMode}
        matchId={match.matchId}
        user={user}
        partnerName={partner?.name || 'your match'}
        onClose={() => setDrawerOpen(false)}
        onProposeDate={handleProposeDate}
        onSendPlan={handleSendPlan}
      />

      <QrPassModal pass={activeQrPass} onClose={() => setActiveQrPass(null)} />
    </div>
  );
}

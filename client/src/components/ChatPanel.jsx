import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import {
  Bot,
  CalendarPlus,
  CheckCircle2,
  MapPin,
  PlaneTakeoff,
  QrCode,
  Send,
  Sparkles,
  TicketPercent,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { getSocket } from '../lib/socket.js';
import { avatarTone, formatInr, formatTime, initialsOf } from '../lib/avatar.js';
import MagneticButton from './MagneticButton.jsx';

const ICEBREAKERS = [
  'Hey! Our Red-String score was wild 😄 How’s your week going?',
  'Espresso at our midpoint this weekend?',
  'Tiebreaker: mountains or coastal cliffs for a 3-day getaway?',
];

function QrThumb({ payload }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!payload) return;
    let alive = true;
    QRCode.toDataURL(payload, { width: 96, margin: 1, color: { dark: '#0B0B0D', light: '#FFFFFF' } })
      .then((u) => alive && setUrl(u))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [payload]);

  if (!url) return null;
  return (
    <img
      src={url}
      alt="QR voucher thumbnail"
      className="h-14 w-14 shrink-0 rounded-xl border border-black/10 bg-white p-1"
    />
  );
}

export default function ChatPanel({
  matchId,
  user,
  partner,
  externalMessage,
  onOpenPlanner,
  onViewQrPass,
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const listRef = useRef(null);
  const typingTimerRef = useRef(null);

  const upsertMessage = (msg) => {
    if (!msg?.id) return;
    setMessages((prev) => {
      const exists = prev.some((m) => m.id === msg.id);
      if (exists) return prev.map((m) => (m.id === msg.id ? msg : m));
      return [...prev, msg];
    });
  };

  useEffect(() => {
    if (externalMessage && externalMessage.matchId === matchId) {
      upsertMessage(externalMessage);
    }
  }, [externalMessage, matchId]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    api
      .getMessages(matchId)
      .then((res) => alive && setMessages(res.messages || []))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [matchId]);

  useEffect(() => {
    const socket = getSocket();

    const joinRoom = () => {
      setConnected(socket.connected);
      socket.emit('join_match_room', { matchId, userId: user.id }, (ack) => {
        if (!ack?.ok && ack?.error) setError(ack.error);
      });
    };

    const onConnect = () => {
      setConnected(true);
      joinRoom();
    };
    const onDisconnect = () => setConnected(false);
    const onNewMessage = (msg) => msg.matchId === matchId && upsertMessage(msg);
    const onUpdatedMessage = (msg) => msg.matchId === matchId && upsertMessage(msg);
    const onTyping = (ev) => {
      if (ev.matchId === matchId && ev.userId !== user.id) {
        setPartnerTyping(Boolean(ev.isTyping));
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('new_message', onNewMessage);
    socket.on('message_updated', onUpdatedMessage);
    socket.on('typing', onTyping);

    if (socket.connected) joinRoom();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('new_message', onNewMessage);
      socket.off('message_updated', onUpdatedMessage);
      socket.off('typing', onTyping);
    };
  }, [matchId, user.id]);

  // Gentle REST polling fallback when running serverless (Socket.io offline)
  useEffect(() => {
    if (connected) return;
    const timer = setInterval(() => {
      api
        .getMessages(matchId)
        .then((res) => {
          if (Array.isArray(res.messages)) setMessages(res.messages);
        })
        .catch(() => {});
    }, 4500);
    return () => clearInterval(timer);
  }, [connected, matchId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, partnerTyping]);

  const emitSocket = (event, payload) =>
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

  const sendText = async (textToSend) => {
    const content = textToSend.trim();
    if (!content) return;
    setError('');
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('typing', { matchId, userId: user.id, isTyping: false });
    }
    let saved;
    try {
      saved = await emitSocket('send_message', {
        matchId,
        senderId: user.id,
        content,
        messageType: 'text',
      });
    } catch {
      const res = await api.sendMessage(matchId, {
        senderId: user.id,
        content,
        messageType: 'text',
      });
      saved = res.message;
    }
    upsertMessage(saved);
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    setDraft('');
    try {
      await sendText(content);
    } catch (err) {
      setError(err.message);
      setDraft(content);
    }
  };

  const handleDraftChange = (val) => {
    setDraft(val);
    const socket = getSocket();
    if (!socket.connected) return;
    socket.emit('typing', { matchId, userId: user.id, isTyping: Boolean(val.trim()) });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing', { matchId, userId: user.id, isTyping: false });
    }, 1200);
  };

  const handleAcceptDateCard = async (messageId) => {
    setAcceptingId(messageId);
    setError('');
    try {
      const accepterId = partner?.id || user.id;
      let updated;
      try {
        updated = await emitSocket('accept_date_card', {
          matchId,
          messageId,
          accepterId,
        });
      } catch {
        const res = await api.acceptDate(matchId, { messageId, accepterId });
        updated = res.message;
      }
      upsertMessage(updated);
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#CCFF00', '#FF3B5C', '#F5F5F0'],
      });
      if (updated?.metadata?.pass) {
        onViewQrPass(updated.metadata.pass);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setAcceptingId(null);
    }
  };

  const handleSimulateReply = async () => {
    if (simulating) return;
    setSimulating(true);
    setError('');
    try {
      const res = await api.simulateReply(matchId, user.id);
      if (res.message) upsertMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSimulating(false);
    }
  };

  const partnerName = partner?.name || 'Match';

  return (
    <div className="flex h-[680px] flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#141417] shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0B0D]/80 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-xs font-extrabold text-white ${avatarTone(
              partnerName,
            )}`}
          >
            {initialsOf(partnerName)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-extrabold text-[#F5F5F0]">
                {partnerName}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2 py-0.5 font-mono text-[9.5px] font-bold text-[#CCFF00]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
                {connected ? 'LIVE SOCKET' : 'LIVE SYNC'}
              </span>
            </div>
            <p className="font-mono text-[10px] text-zinc-400">
              {partner?.city || 'Tricity'} · PERSISTED IN POSTGRESQL
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateReply}
            disabled={simulating}
            title="Simulate a persona-grounded reply for single-device demos"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#141417] px-3 py-2 font-mono text-[10px] font-bold text-zinc-300 transition hover:border-white/25 disabled:opacity-60"
          >
            <Bot className="h-3.5 w-3.5 text-[#CCFF00]" />
            <span className="hidden sm:inline">{simulating ? 'TYPING…' : 'SIMULATE REPLY'}</span>
          </button>

          <MagneticButton
            type="button"
            onClick={() => onOpenPlanner('deals')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B5C] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#FF3B5C]/25 transition hover:bg-[#ff264b]"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Plan a Date / Trip
          </MagneticButton>
        </div>
      </div>

      <div
        ref={listRef}
        className="bg-telemetry-grid scrollbar-thin flex-1 space-y-3.5 overflow-y-auto bg-[#0B0B0D]/75 p-4 sm:p-5"
      >
        {loading ? (
          <div className="py-12 text-center font-mono text-xs text-zinc-500">
            HYDRATING CHAT STREAM…
          </div>
        ) : messages.length === 0 ? (
          <div className="mx-auto max-w-sm rounded-3xl border border-white/[0.08] bg-[#141417] p-5 text-center text-xs text-zinc-400">
            <Sparkles className="mx-auto h-5 w-5 text-[#CCFF00]" />
            <p className="mt-2 font-bold text-[#F5F5F0]">
              Constellation unlocked with {partnerName}.
            </p>
            <p className="mt-1">
              Tap an icebreaker below or launch <strong>Plan a Date / Trip</strong> for midpoint
              boarding passes.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === user.id;

            if (msg.messageType === 'date_invite') {
              const meta = msg.metadata || {};
              const confirmed = meta.status === 'confirmed';
              const rest = meta.restaurant || {};
              const pass = meta.pass;

              if (confirmed && pass) {
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="sr-holo-border w-full max-w-sm rounded-[22px] p-[1.5px] shadow-2xl">
                      <div className="overflow-hidden rounded-[20px] bg-[#F5F5F0] text-[#0B0B0D]">
                        <div className="flex items-center justify-between bg-[#0B0B0D] px-4 py-2.5 text-[10px] font-bold">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[#CCFF00]">
                            <TicketPercent className="h-3.5 w-3.5" />
                            CONFIRMED DATE PASS
                          </span>
                          <span className="font-mono text-zinc-400">
                            {formatTime(msg.createdAt)}
                          </span>
                        </div>

                        <div className="p-4">
                          <div className="font-display text-lg font-extrabold">{rest.name}</div>
                          <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-zinc-600">
                            <MapPin className="h-3 w-3 text-[#FF3B5C]" />
                            {rest.area} · {meta.scheduledTime}
                          </div>

                          <div className="mt-2.5 inline-flex rounded-lg bg-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-bold text-[#CCFF00]">
                            {meta.perk}
                          </div>

                          <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-2.5">
                            <div>
                              <div className="font-mono text-[9px] font-bold uppercase text-zinc-500">
                                VOUCHER ID
                              </div>
                              <div className="font-mono text-base font-extrabold text-[#0B0B0D]">
                                {pass.voucherCode}
                              </div>
                              <button
                                type="button"
                                onClick={() => onViewQrPass(pass)}
                                className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#FF3B5C] hover:underline"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                OPEN FULL PASS
                              </button>
                            </div>
                            <QrThumb payload={pass.qrPayload} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#FF3B5C]/40 bg-[#141417] shadow-xl">
                    <div className="flex items-center justify-between bg-[#FF3B5C] px-4 py-2.5 font-mono text-[10px] font-bold text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <TicketPercent className="h-3.5 w-3.5" />
                        DATE INVITE TICKET
                      </span>
                      <span>{formatTime(msg.createdAt)}</span>
                    </div>

                    <div className="p-4">
                      <div className="font-display text-base font-extrabold text-[#F5F5F0]">
                        {rest.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                        <MapPin className="h-3 w-3 text-[#FF3B5C]" />
                        {rest.area} · {meta.scheduledTime}
                      </div>

                      <div className="mt-2.5 inline-flex rounded-lg border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#CCFF00]">
                        {meta.perk}
                      </div>

                      <button
                        type="button"
                        disabled={acceptingId === msg.id}
                        onClick={() => handleAcceptDateCard(msg.id)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F5F5F0] px-4 py-2.5 text-xs font-extrabold text-[#0B0B0D] transition hover:bg-[#CCFF00] disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#FF3B5C]" />
                        {acceptingId === msg.id
                          ? 'Generating Pass…'
                          : isMine
                            ? `Accept as ${partnerName} (Demo)`
                            : 'Accept & Generate QR Pass'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            }

            if (msg.messageType === 'trip_plan') {
              const meta = msg.metadata || {};
              const isWeekend = meta.planKind === 'weekend';
              const dest = meta.destination;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.12] bg-[#141417] shadow-xl">
                    <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1C1C22] px-4 py-2.5 font-mono text-[10px] font-bold text-[#CCFF00]">
                      <span className="inline-flex items-center gap-1.5">
                        <PlaneTakeoff className="h-3.5 w-3.5" />
                        {isWeekend ? '48H WEEKEND BLENDER' : `DREAM TRIP // ${dest?.name || ''}`}
                      </span>
                      <span className="text-zinc-400">{formatTime(msg.createdAt)}</span>
                    </div>

                    <div className="p-4 text-xs">
                      {isWeekend && Array.isArray(meta.schedule) ? (
                        <div className="space-y-1.5">
                          {meta.schedule.map((s, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.05] bg-[#0B0B0D] px-3 py-2"
                            >
                              <span className="font-mono text-[10px] font-bold uppercase text-[#FF3B5C]">
                                {s.day.slice(0, 3)} {s.slot}
                              </span>
                              <span className="text-right text-[#F5F5F0]">{s.activity}</span>
                            </div>
                          ))}
                        </div>
                      ) : dest ? (
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-display text-base font-extrabold text-[#F5F5F0]">
                              {dest.name}, {dest.region}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#CCFF00]">
                              {formatInr(dest.budget?.perPerson)}/PP
                            </span>
                          </div>
                          <p className="mt-1 text-zinc-400">{dest.tagline}</p>
                          <div className="mt-2.5 space-y-1 border-t border-white/[0.06] pt-2 text-zinc-300">
                            {(dest.days || []).map((d, i) => (
                              <div key={d.title}>
                                <strong className="font-mono text-[#FF3B5C]">D{i + 1}:</strong>{' '}
                                {d.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-zinc-300">{msg.content}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isMine
                      ? 'rounded-br-sm bg-[#FF3B5C] font-medium text-white'
                      : 'rounded-bl-sm border border-white/[0.08] bg-[#1B1B20] text-[#F5F5F0]'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  <div
                    className={`mt-1 text-right font-mono text-[9.5px] ${
                      isMine ? 'text-white/75' : 'text-zinc-500'
                    }`}
                  >
                    {formatTime(msg.createdAt)}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}

        {partnerTyping && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/[0.08] bg-[#1B1B20] px-3.5 py-2.5">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
              <span
                className="typing-dot h-1.5 w-1.5 rounded-full bg-[#CCFF00]"
                style={{ animationDelay: '0.18s' }}
              />
              <span
                className="typing-dot h-1.5 w-1.5 rounded-full bg-[#CCFF00]"
                style={{ animationDelay: '0.36s' }}
              />
            </div>
          </div>
        )}
      </div>

      {!loading && messages.length <= 3 && (
        <div className="scrollbar-thin flex gap-1.5 overflow-x-auto border-t border-white/[0.06] bg-[#141417] px-3 py-2">
          {ICEBREAKERS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendText(prompt).catch((err) => setError(err.message))}
              className="shrink-0 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-3 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="border-t border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-2 text-xs text-[#FF6B84]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSendText}
        className="flex items-center gap-2 border-t border-white/[0.08] bg-[#141417] p-3 sm:px-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          placeholder={`Message ${partnerName}…`}
          className="flex-1 rounded-full border border-white/[0.1] bg-[#0B0B0D] px-4 py-2.5 text-sm text-[#F5F5F0] outline-none transition focus:border-[#FF3B5C]"
        />
        <MagneticButton
          type="submit"
          disabled={!draft.trim()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F0] px-5 py-2.5 text-xs font-extrabold text-[#0B0B0D] transition hover:bg-[#CCFF00] disabled:opacity-40"
        >
          <span>Send</span>
          <Send className="h-3.5 w-3.5" />
        </MagneticButton>
      </form>
    </div>
  );
}

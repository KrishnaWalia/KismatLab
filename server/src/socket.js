// Socket.io real-time layer — every event is persisted to PostgreSQL (Neon) first,
// then broadcast to the match room.
import { createMessage, proposeDate, acceptDateCard, resolvePair } from './services/index.js';

const room = (matchId) => `match:${matchId}`;
const safeAck = (ack) => (typeof ack === 'function' ? ack : () => {});

export function registerSocket(io) {
  io.on('connection', (socket) => {
    socket.on('join_match_room', async ({ matchId, userId } = {}, ack) => {
      ack = safeAck(ack);
      try {
        const { match } = await resolvePair(matchId, userId);
        if (![match.userAId, match.userBId].includes(userId)) throw new Error('Not a participant of this match');
        for (const r of socket.rooms) if (r.startsWith('match:')) socket.leave(r);
        socket.join(room(matchId));
        socket.data.userId = userId;
        ack({ ok: true });
      } catch (err) {
        ack({ ok: false, error: err.message });
      }
    });

    socket.on('send_message', async ({ matchId, senderId, content, messageType = 'text', metadata = {} } = {}, ack) => {
      ack = safeAck(ack);
      try {
        const type = ['text', 'trip_plan'].includes(messageType) ? messageType : 'text';
        const message = await createMessage({ matchId, senderId, messageType: type, content, metadata });
        io.to(room(matchId)).emit('new_message', message);
        ack({ ok: true, message });
      } catch (err) {
        ack({ ok: false, error: err.message });
      }
    });

    socket.on('propose_date_card', async ({ matchId, senderId, restaurantId, scheduledTime } = {}, ack) => {
      ack = safeAck(ack);
      try {
        const message = await proposeDate({ matchId, senderId, restaurantId, scheduledTime });
        io.to(room(matchId)).emit('new_message', message);
        ack({ ok: true, message });
      } catch (err) {
        ack({ ok: false, error: err.message });
      }
    });

    socket.on('accept_date_card', async ({ matchId, messageId, accepterId } = {}, ack) => {
      ack = safeAck(ack);
      try {
        const message = await acceptDateCard({ matchId, messageId, accepterId });
        io.to(room(matchId)).emit('message_updated', message);
        ack({ ok: true, message });
      } catch (err) {
        ack({ ok: false, error: err.message });
      }
    });

    socket.on('typing', ({ matchId, userId, isTyping } = {}) => {
      if (matchId) socket.to(room(matchId)).emit('typing', { matchId, userId, isTyping: !!isTyping });
    });
  });
}

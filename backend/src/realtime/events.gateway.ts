import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/api/socket',
  cors: {
    origin: [
      process.env.CORS_ORIGIN || 'http://localhost:5173',
      'http://127.0.0.1:5173',"*"
    ],
    credentials: true,
  },
})
export class EventsGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('joinEvent')
  handleJoinEvent(
    @MessageBody() data: { eventId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`event:${data.eventId}`);
    return { joined: true, eventId: data.eventId };
  }

  async broadcastRsvpUpdate(eventId: string, counts: any) {
    this.server.to(`event:${eventId}`).emit('rsvpUpdate', { eventId, counts });
  }
}
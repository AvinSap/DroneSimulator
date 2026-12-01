import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { SimulationService } from './simulation.service';
import { SimEvent } from './simulation.types';
import type { StartPayload } from './simulation.types';

@WebSocketGateway({ cors: { origin: 'http://localhost:5173' } })
export class SimulationGateway implements OnGatewayDisconnect {
  constructor(private readonly simulationService: SimulationService) {}

  @SubscribeMessage(SimEvent.Start)
  handleStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: StartPayload,
  ): void {
    try {
      this.simulationService.start(client.id, body.scenarioId, body.mode, (state) =>
        client.emit(SimEvent.State, state),
      );
    } catch (err) {
      client.emit(SimEvent.Error, { message: (err as Error).message });
    }
  }

  @SubscribeMessage(SimEvent.Pause)
  handlePause(@ConnectedSocket() client: Socket): void {
    this.simulationService.pause(client.id);
  }

  @SubscribeMessage(SimEvent.Resume)
  handleResume(@ConnectedSocket() client: Socket): void {
    this.simulationService.resume(client.id);
  }

  @SubscribeMessage(SimEvent.Stop)
  handleStop(@ConnectedSocket() client: Socket): void {
    this.simulationService.stop(client.id);
  }

  handleDisconnect(client: Socket): void {
    this.simulationService.stop(client.id);
  }
}
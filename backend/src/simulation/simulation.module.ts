import { Module } from '@nestjs/common';
import { ScenariosModule } from '../scenarios/scenarios.module';
import { SimulationService } from './simulation.service';
import { SimulationGateway } from './simulation.gateway';

@Module({
  imports: [ScenariosModule],
  providers: [SimulationService, SimulationGateway],
})
export class SimulationModule {}
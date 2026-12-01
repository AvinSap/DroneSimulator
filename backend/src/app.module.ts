import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ScenariosModule } from './scenarios/scenarios.module';
import { SimulationModule } from './simulation/simulation.module';

@Module({
  imports: [ScenariosModule, SimulationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

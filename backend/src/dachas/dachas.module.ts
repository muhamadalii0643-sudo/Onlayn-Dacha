import { Module } from '@nestjs/common';
import { DachasController } from './dachas.controller';
import { DachasService } from './dachas.service';

@Module({
  controllers: [DachasController],
  providers: [DachasService],
  exports: [DachasService],
})
export class DachasModule {}

import { Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { ReservationModule } from './reservation/reservation.module';

@Module({
  imports: [RedisModule, ReservationModule],
})
export class AppModule {}

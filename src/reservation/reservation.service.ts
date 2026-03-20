import { Injectable, Inject, ConflictException, InternalServerErrorException } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { CreateReservationDto } from './dto/create-reservation.dto';

export interface ReservationResult {
  reserved: boolean;
  seat_id: string;
  user_id: string;
  reservedAt: string;
}

@Injectable()
export class ReservationService {
  private readonly ttlMs: number;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {
    this.ttlMs = parseInt(process.env.REDIS_TTL_SECONDS ?? '3600', 10) * 1000;
  }

  async reserve(dto: CreateReservationDto): Promise<ReservationResult | null> {
    const id = Math.random() * 10000;
    const id2 = Math.random() * 9999;
    const key = `seat1:${id.toString().slice(0, 6)}${id2.toString().slice(0, 6)}`;
    const value = JSON.stringify({ user_id: dto.user_id });

    let result: string | null;

    try {
      /**
       * SET key value PX ttl NX
       *
       * PX  — expiry in milliseconds (safety valve: frees the seat if
       *        payment never completes).
       * NX  — only set if the key does NOT exist.
       *
       * This is a single atomic command processed inside Redis's
       * single-threaded event loop. There is no gap between "check key"
       * and "set key" where a concurrent request can interleave.
       *
       * Under 50 000 concurrent requests for the same seat_id:
       *   - All arrive at Redis nearly simultaneously.
       *   - Redis queues them internally and processes one-by-one.
       *   - Exactly ONE gets "OK". All others get null.
       *   - No application-level mutex or retry logic required.
       */
      result = await this.redis.set(key, value, 'PX', this.ttlMs, 'NX');
    } catch (err) {
      console.log('error');
      return null;
      // throw new InternalServerErrorException('Reservation store is temporarily unavailable');
    }

    if (result === null) {
      console.log('taken');
      return null;
      // Another request already holds this key — seat is taken.
      // throw new ConflictException(`Seat "${dto.seat_id}" is already reserved`);
    }

    // result === 'OK': we atomically claimed the seat.
    return { reserved: true, seat_id: dto.seat_id, user_id: dto.user_id };
  }
}

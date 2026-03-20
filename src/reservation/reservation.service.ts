import { Injectable, Inject, ConflictException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { CreateReservationDto } from './dto/create-reservation.dto';

export interface ReservationResult {
  reserved: boolean;
  seat_id?: string;
  user_id?: string;
}

const timeoutTime = 10 * 1000;

@Injectable()
export class ReservationService {
  private readonly ttlMs: number;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async reserve(dto: CreateReservationDto): Promise<ReservationResult> {
    const key = `seat1:${dto.seat_id}`;

    let result: string | null;

    try {
      result = await this.redis.set(key, dto.user_id, 'PX', timeoutTime, 'NX');
    } catch (err) {
      throw new BadRequestException();
    }

    if (result === null) {
      return { reserved: false };
    }

    return { reserved: true, seat_id: dto.seat_id, user_id: dto.user_id };
  }
}

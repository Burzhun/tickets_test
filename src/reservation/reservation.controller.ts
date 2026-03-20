import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ReservationService, ReservationResult } from './reservation.service';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Controller('reserve')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  reserve(@Body() dto: CreateReservationDto): Promise<ReservationResult | null> {
    return this.reservationService.reserve(dto);
  }
}

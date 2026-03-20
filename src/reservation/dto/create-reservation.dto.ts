import { IsString, IsNotEmpty, MaxLength, IsNumber } from 'class-validator';

export class CreateReservationDto {
  @IsNumber()
  @IsNotEmpty()
  user_id!: string;

  @IsNumber()
  @IsNotEmpty()
  seat_id!: string;
}

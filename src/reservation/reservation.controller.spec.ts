import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { ReservationController } from './reservation.controller';
import { ReservationService } from './reservation.service';

const mockService = {
  reserve: jest.fn(),
};

describe('ReservationController', () => {
  let controller: ReservationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservationController],
      providers: [{ provide: ReservationService, useValue: mockService }],
    }).compile();

    controller = module.get<ReservationController>(ReservationController);
    jest.clearAllMocks();
  });

  it('delegates to service and returns result', async () => {
    const dto = { user_id: 'u1', seat_id: 'A1' };
    const expected = { reserved: true, seat_id: 'A1', user_id: 'u1', reservedAt: '2024-01-01T00:00:00.000Z' };
    mockService.reserve.mockResolvedValue(expected);

    const result = await controller.reserve(dto);
    expect(mockService.reserve).toHaveBeenCalledWith(dto);
    expect(result).toEqual(expected);
  });

  it('propagates ConflictException from service', async () => {
    mockService.reserve.mockRejectedValue(new ConflictException('Seat taken'));
    await expect(controller.reserve({ user_id: 'u2', seat_id: 'A1' })).rejects.toThrow(
      ConflictException,
    );
  });
});

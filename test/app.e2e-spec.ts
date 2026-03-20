import { Test, TestingModule } from '@nestjs/testing';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';

/**
 * E2E tests require a running Redis instance.
 * Start one with: docker compose up -d redis
 */
describe('POST /reserve (e2e)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('201: reserves a seat successfully', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/reserve',
      payload: { user_id: 'e2e-user-1', seat_id: `e2e-seat-${Date.now()}` },
    });
    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.reserved).toBe(true);
  });

  it('409: second request for the same seat is rejected', async () => {
    const seat_id = `e2e-conflict-${Date.now()}`;
    await app.inject({
      method: 'POST',
      url: '/reserve',
      payload: { user_id: 'user-a', seat_id },
    });
    const response = await app.inject({
      method: 'POST',
      url: '/reserve',
      payload: { user_id: 'user-b', seat_id },
    });
    expect(response.statusCode).toBe(409);
  });

  it('422: rejects missing fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/reserve',
      payload: { user_id: 'only-user' },
    });
    expect(response.statusCode).toBe(422);
  });

  it('422: rejects unknown fields (whitelist)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/reserve',
      payload: { user_id: 'u1', seat_id: 'A1', extra: 'field' },
    });
    expect(response.statusCode).toBe(422);
  });
});

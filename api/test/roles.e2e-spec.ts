process.env.JWT_SECRET = 'test-secret';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { sign } from 'jsonwebtoken';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const fakeDb: any = {
  pair: { findMany: async () => [], create: async () => ({ id: 1 }) },
  user: { findUnique: async () => null, update: async () => ({ id: 1 }) },
};

describe('Auth and role guards (e2e)', () => {
  let app: INestApplication;
  const token = (role: string) => sign({ sub: 1, email: 'a@b.c', role }, 'test-secret');

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService).useValue(fakeDb).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });
  afterAll(() => app.close());

  it('rejects orders without a token (401)', () => request(app.getHttpServer()).get('/orders').expect(401));
  it('rejects a TRADER on an admin route (403)', () =>
    request(app.getHttpServer()).post('/admin/pairs').set('Authorization', `Bearer ${token('TRADER')}`).send({ symbol: 'X/Y', basePrice: 1 }).expect(403));
  it('allows an ADMIN on an admin route (201)', () =>
    request(app.getHttpServer()).post('/admin/pairs').set('Authorization', `Bearer ${token('ADMIN')}`).send({ symbol: 'X/Y', basePrice: 1 }).expect(201));
  it('rejects a bad registration body (400)', () =>
    request(app.getHttpServer()).post('/auth/register').send({ email: 'bad', password: '1' }).expect(400));
});
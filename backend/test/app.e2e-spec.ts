import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('OnlaynDacha API (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns ok and x-request-id header', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.database.dachasCount).toBeGreaterThanOrEqual(6);
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('GET /api/v1/metrics returns Prometheus exposition metrics', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/metrics')
      .expect(200);

    expect(res.text).toContain('onlayndacha_http_requests_total');
    expect(res.text).toContain('onlayndacha_dachas_total');
  });

  it('GET /api/v1/dachas supports filtering by region', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/dachas?region=Chorvoq')
      .expect(200);

    expect(res.body.items.length).toBeGreaterThanOrEqual(1);
    expect(res.body.items[0].district).toContain('Chorvoq');
  });

  it('JWT Auth flow: login, /me, RBAC 403 for USER creating dacha, 401 on invalid token', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'user@onlayndacha.uz', password: 'User1234!' })
      .expect(200);

    const token = loginRes.body.accessToken;
    expect(token).toBeTruthy();

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(meRes.body.email).toBe('user@onlayndacha.uz');

    // USER role cannot create a dacha (403)
    await request(app.getHttpServer())
      .post('/api/v1/dachas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Villa',
        region: 'Toshkent viloyati',
        district: 'Chorvoq',
        address: 'Chorvoq 1',
        description: 'Test',
        pricePerNight: 1500000,
        maxGuests: 8,
        bedrooms: 3,
        bathrooms: 2,
        areaSqm: 150,
        amenities: ['Wi-Fi'],
        images: ['https://example.com/1.jpg'],
      })
      .expect(403);
  });

  it('rejects unknown payload fields with 400 Bad Request', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'user@onlayndacha.uz',
        password: 'User1234!',
        maliciousExtraField: true,
      })
      .expect(400);
  });
});

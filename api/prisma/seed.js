require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const db = new PrismaClient();

async function main() {
  const pairs = [['EUR/USD', 1.08], ['GBP/USD', 1.27], ['USD/JPY', 150], ['USD/KES', 129], ['AUD/USD', 0.66]];
  for (const [symbol, basePrice] of pairs) {
    await db.pair.upsert({ where: { symbol }, update: {}, create: { symbol, basePrice } });
  }
  await db.user.upsert({
    where: { email: 'admin@pipwise.app' }, update: {},
    create: { email: 'admin@pipwise.app', password: await bcrypt.hash('admin123', 10), role: 'ADMIN' },
  });
  console.log('Seeded');
}
main().finally(() => db.$disconnect());
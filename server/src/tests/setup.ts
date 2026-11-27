import { afterAll } from 'vitest';
import { prisma } from '../infrastructure/database/prisma.js';

// Close database connections after every test file. The pooler only allows a limited number
// of connections in total, and unclosed pools from earlier files would starve later ones.
afterAll(async () => {
  await prisma.$disconnect();
});

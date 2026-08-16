// Seeds a default admin account. Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@mamalink.app';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Admin already exists:', email);
    return;
  }

  const password = await bcrypt.hash('Admin@12345', 10);
  const admin = await prisma.user.create({
    data: { email, password, fullName: 'MamaLink Admin', role: 'ADMIN' },
  });

  console.log('Created admin user:');
  console.log('  email:', admin.email);
  console.log('  password: Admin@12345');
  console.log('Please change this password after first login.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

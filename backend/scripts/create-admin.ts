import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@threadpro.com';
    const password = 'adminpassword';
    const name = 'Admin User';

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: { role: 'admin' },
            create: {
                email,
                password: hashedPassword,
                name,
                role: 'admin',
            },
        });
        console.log(`Admin user ${user.email} created/updated.`);
    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();

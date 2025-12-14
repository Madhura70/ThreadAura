const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkProducts() {
    try {
        const products = await prisma.product.findMany({
            select: { id: true, name: true }
        });
        console.log('Products in database:');
        console.log(JSON.stringify(products, null, 2));

        if (products.length === 0) {
            console.log('\n⚠️  No products found! Run: node scripts/seed-products.js');
        }
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkProducts();

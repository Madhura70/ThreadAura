const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding products...');

    // Clear existing data in correct order (foreign key constraints)
    console.log('Clearing order items...');
    await prisma.orderItem.deleteMany({});

    console.log('Clearing order status history...');
    await prisma.orderStatusHistory.deleteMany({});

    console.log('Clearing orders...');
    await prisma.order.deleteMany({});

    console.log('Clearing designs...');
    await prisma.design.deleteMany({});

    console.log('Clearing wishlists...');
    await prisma.wishlist.deleteMany({});

    console.log('Clearing products...');
    await prisma.product.deleteMany({});

    console.log('✅ Cleared existing data');

    // Create sample products
    const products = [
        {
            name: 'Classic T-Shirt',
            description: 'Premium cotton t-shirt perfect for custom embroidery',
            basePrice: 29.99,
            maxEmbroideryArea: 100,
            imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        },
        {
            name: 'Hoodie',
            description: 'Comfortable hoodie with spacious design area',
            basePrice: 49.99,
            maxEmbroideryArea: 150,
            imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80',
        },
        {
            name: 'Baseball Cap',
            description: 'Classic cap ideal for logo embroidery',
            basePrice: 24.99,
            maxEmbroideryArea: 50,
            imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80',
        },
        {
            name: 'Polo Shirt',
            description: 'Professional polo shirt for business branding',
            basePrice: 34.99,
            maxEmbroideryArea: 80,
            imageUrl: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80',
        },
        {
            name: 'Tote Bag',
            description: 'Eco-friendly tote bag for custom designs',
            basePrice: 19.99,
            maxEmbroideryArea: 120,
            imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80',
        },
        {
            name: 'Sweatshirt',
            description: 'Cozy sweatshirt with large embroidery area',
            basePrice: 44.99,
            maxEmbroideryArea: 140,
            imageUrl: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=800&q=80',
        },
        {
            name: 'Beanie',
            description: 'Warm beanie perfect for winter branding',
            basePrice: 18.99,
            maxEmbroideryArea: 40,
            imageUrl: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&q=80',
        },
        {
            name: 'Denim Jacket',
            description: 'Classic denim jacket for statement embroidery',
            basePrice: 79.99,
            maxEmbroideryArea: 160,
            imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
        },
    ];

    for (const product of products) {
        await prisma.product.create({
            data: product,
        });
        console.log(`Created: ${product.name}`);
    }

    console.log('✅ Seeding completed!');
}

main()
    .catch((e) => {
        console.error('Error seeding products:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

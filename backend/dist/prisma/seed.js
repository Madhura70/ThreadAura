"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        // Clear existing products
        yield prisma.product.deleteMany({});
        // Create diverse product catalog
        const products = [
            {
                name: 'Classic Cotton T-Shirt',
                description: 'Premium 100% cotton t-shirt, perfect for custom embroidery. Soft, breathable, and durable.',
                basePrice: 19.99,
                maxEmbroideryArea: 64,
                imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'
            },
            {
                name: 'Premium Polo Shirt',
                description: 'Classic polo shirt with collar. Ideal for business casual and team uniforms.',
                basePrice: 29.99,
                maxEmbroideryArea: 48,
                imageUrl: 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400'
            },
            {
                name: 'Comfort Hoodie',
                description: 'Cozy fleece hoodie with kangaroo pocket. Perfect for custom designs and logos.',
                basePrice: 39.99,
                maxEmbroideryArea: 100,
                imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
            },
            {
                name: 'Baseball Cap',
                description: 'Adjustable baseball cap with structured front panel. Great for embroidered logos.',
                basePrice: 14.99,
                maxEmbroideryArea: 24,
                imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400'
            },
            {
                name: 'Performance T-Shirt',
                description: 'Moisture-wicking athletic t-shirt. Perfect for sports teams and active wear.',
                basePrice: 24.99,
                maxEmbroideryArea: 64,
                imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400'
            },
            {
                name: 'Zip-Up Hoodie',
                description: 'Full-zip hoodie with side pockets. Ideal for large custom designs on the back.',
                basePrice: 44.99,
                maxEmbroideryArea: 120,
                imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400'
            }
        ];
        for (const product of products) {
            yield prisma.product.create({
                data: product
            });
        }
        console.log('Seed data created');
    });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));

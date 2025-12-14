import { calculatePrice, PriceInput } from '../src/services/priceCalculator';

describe('Price Calculator', () => {
    it('should calculate base price correctly', () => {
        const input: PriceInput = {
            basePrice: 10,
            stitchCount: 0,
            colorCount: 0,
            designComplexity: 'low',
            quantity: 1,
            isRush: false
        };
        const result = calculatePrice(input);
        expect(result.totalPrice).toBe(10.00);
    });

    it('should calculate stitch and color costs', () => {
        const input: PriceInput = {
            basePrice: 10,
            stitchCount: 1000, // 0.50
            colorCount: 2, // 3.00
            designComplexity: 'low',
            quantity: 1,
            isRush: false
        };
        const result = calculatePrice(input);
        // 10 + 0.50 + 3.00 = 13.50
        expect(result.totalPrice).toBe(13.50);
    });

    it('should apply complexity multiplier', () => {
        const input: PriceInput = {
            basePrice: 10,
            stitchCount: 1000, // 0.50
            colorCount: 2, // 3.00
            designComplexity: 'medium', // 1.2 multiplier on decoration cost (3.50 * 1.2 = 4.20)
            quantity: 1,
            isRush: false
        };
        const result = calculatePrice(input);
        // 10 + 4.20 = 14.20
        expect(result.totalPrice).toBe(14.20);
    });

    it('should apply rush fee', () => {
        const input: PriceInput = {
            basePrice: 10,
            stitchCount: 0,
            colorCount: 0,
            designComplexity: 'low',
            quantity: 1,
            isRush: true // 20%
        };
        const result = calculatePrice(input);
        // 10 * 1.2 = 12.00
        expect(result.totalPrice).toBe(12.00);
    });

    it('should calculate total for quantity', () => {
        const input: PriceInput = {
            basePrice: 10,
            stitchCount: 0,
            colorCount: 0,
            designComplexity: 'low',
            quantity: 5,
            isRush: false
        };
        const result = calculatePrice(input);
        expect(result.totalPrice).toBe(50.00);
    });
});

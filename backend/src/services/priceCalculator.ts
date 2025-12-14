export interface PriceInput {
    basePrice: number;
    stitchCount: number;
    colorCount: number;
    designComplexity: 'low' | 'medium' | 'high';
    quantity: number;
    isRush: boolean;
}

export interface PriceBreakdown {
    basePriceTotal: number;
    stitchCost: number;
    colorCost: number;
    complexityMultiplier: number;
    rushFee: number;
    unitPrice: number;
    totalPrice: number;
}

const COST_PER_STITCH = 0.0005; // $0.50 per 1000 stitches
const COST_PER_COLOR = 1.50;
const COMPLEXITY_MULTIPLIERS = {
    low: 1.0,
    medium: 1.2,
    high: 1.5,
};
const RUSH_FEE_PERCENTAGE = 0.20;

export const calculatePrice = (input: PriceInput): PriceBreakdown => {
    const { basePrice, stitchCount, colorCount, designComplexity, quantity, isRush } = input;

    const stitchCost = stitchCount * COST_PER_STITCH;
    const colorCost = colorCount * COST_PER_COLOR;

    const complexityMultiplier = COMPLEXITY_MULTIPLIERS[designComplexity] || 1.0;

    // Base cost of the decoration (stitches + colors) * complexity
    const decorationCost = (stitchCost + colorCost) * complexityMultiplier;

    // Unit price before rush
    let unitPrice = basePrice + decorationCost;

    // Rush fee
    let rushFee = 0;
    if (isRush) {
        rushFee = unitPrice * RUSH_FEE_PERCENTAGE;
        unitPrice += rushFee;
    }

    const totalPrice = unitPrice * quantity;

    return {
        basePriceTotal: basePrice * quantity,
        stitchCost,
        colorCost,
        complexityMultiplier,
        rushFee: rushFee * quantity,
        unitPrice: parseFloat(unitPrice.toFixed(2)),
        totalPrice: parseFloat(totalPrice.toFixed(2)),
    };
};

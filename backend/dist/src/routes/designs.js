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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const priceCalculator_1 = require("../services/priceCalculator");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Validate design data
router.post('/validate', (req, res) => {
    const { data } = req.body;
    if (!data || typeof data !== 'object') {
        return res.status(400).json({ valid: false, error: 'Invalid design data' });
    }
    res.json({ valid: true });
});
// Calculate price
router.post('/calculate-price', (req, res) => {
    try {
        const input = req.body;
        const breakdown = (0, priceCalculator_1.calculatePrice)(input);
        res.json(breakdown);
    }
    catch (error) {
        res.status(400).json({ error: 'Calculation failed' });
    }
});
// Save design
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data, previewUrl, productId } = req.body;
        console.log('Saving design with productId:', productId);
        if (!productId) {
            return res.status(400).json({ error: 'productId is required' });
        }
        const design = yield prisma.design.create({
            data: {
                canvasData: JSON.stringify(data),
                previewUrl,
                productId
            }
        });
        res.json(design);
    }
    catch (error) {
        console.error('Error saving design:', error);
        res.status(500).json({ error: 'Failed to save design', details: error instanceof Error ? error.message : 'Unknown error' });
    }
}));
exports.default = router;

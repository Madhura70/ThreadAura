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
exports.sendPaymentReceipt = exports.sendOrderConfirmation = exports.sendWelcomeEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
// Create a transporter
// For development, we'll use Ethereal which catches emails
// For production, you would use a real SMTP service (SendGrid, AWS SES, etc.)
const createTransporter = () => __awaiter(void 0, void 0, void 0, function* () {
    // If we have explicit SMTP credentials, use them
    if (process.env.SMTP_HOST) {
        return nodemailer_1.default.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    // Otherwise, generate a test account with Ethereal
    const testAccount = yield nodemailer_1.default.createTestAccount();
    console.log('Using Ethereal Email for development');
    console.log(`Ethereal User: ${testAccount.user}`);
    console.log(`Ethereal Pass: ${testAccount.pass}`);
    return nodemailer_1.default.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });
});
// Singleton transporter instance promise
let transporterPromise = null;
const getTransporter = () => {
    if (!transporterPromise) {
        transporterPromise = createTransporter();
    }
    return transporterPromise;
};
const sendEmail = (to, subject, html) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const transporter = yield getTransporter();
        const info = yield transporter.sendMail({
            from: '"ThreadPro Support" <support@threadpro.com>',
            to,
            subject,
            html,
        });
        console.log(`Email sent: ${info.messageId}`);
        // Preview only available when sending through an Ethereal account
        const previewUrl = nodemailer_1.default.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(`Preview URL: ${previewUrl}`);
        }
        return info;
    }
    catch (error) {
        console.error('Error sending email:', error);
        // Don't throw error to prevent blocking main flow
        return null;
    }
});
exports.sendEmail = sendEmail;
const sendWelcomeEmail = (email, name) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Welcome to ThreadPro!';
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #000;">Welcome to ThreadPro, ${name}!</h1>
            <p>We're excited to have you on board. Start creating your custom embroidery designs today.</p>
            <div style="margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/products" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Start Designing</a>
            </div>
            <p>If you have any questions, feel free to reply to this email.</p>
        </div>
    `;
    return (0, exports.sendEmail)(email, subject, html);
});
exports.sendWelcomeEmail = sendWelcomeEmail;
const sendOrderConfirmation = (email, orderId, total, items) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = `Order Confirmation #${orderId}`;
    const itemsHtml = items.map(item => {
        var _a;
        return `
        <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
            <strong>${((_a = item.product) === null || _a === void 0 ? void 0 : _a.name) || 'Custom Product'}</strong> x ${item.quantity}<br>
            $${item.price.toFixed(2)}
        </div>
    `;
    }).join('');
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #000;">Order Confirmed!</h1>
            <p>Thank you for your order. We've received it and will start processing it soon.</p>
            
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Order Summary</h3>
                <p><strong>Order ID:</strong> ${orderId}</p>
                
                <div style="margin: 20px 0;">
                    ${itemsHtml}
                </div>
                
                <div style="border-top: 2px solid #eee; padding-top: 10px; text-align: right;">
                    <strong>Total: $${total.toFixed(2)}</strong>
                </div>
            </div>
            
            <p>You can track your order status in your <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/profile">profile</a>.</p>
        </div>
    `;
    return (0, exports.sendEmail)(email, subject, html);
});
exports.sendOrderConfirmation = sendOrderConfirmation;
const sendPaymentReceipt = (email, orderId, amount) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = `Payment Receipt for Order #${orderId}`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #000;">Payment Received</h1>
            <p>We've successfully processed your payment for Order #${orderId}.</p>
            
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; margin: 20px 0;">
                <p><strong>Amount Paid:</strong> $${amount.toFixed(2)}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <p>Thank you for shopping with ThreadPro!</p>
        </div>
    `;
    return (0, exports.sendEmail)(email, subject, html);
});
exports.sendPaymentReceipt = sendPaymentReceipt;

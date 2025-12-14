import nodemailer from 'nodemailer';

// Create a transporter
// For development, we'll use Ethereal which catches emails
// For production, you would use a real SMTP service (SendGrid, AWS SES, etc.)
const createTransporter = async () => {
    // If we have explicit SMTP credentials, use them
    if (process.env.SMTP_HOST) {
        return nodemailer.createTransport({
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
    const testAccount = await nodemailer.createTestAccount();

    console.log('Using Ethereal Email for development');
    console.log(`Ethereal User: ${testAccount.user}`);
    console.log(`Ethereal Pass: ${testAccount.pass}`);

    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });
};

// Singleton transporter instance promise
let transporterPromise: Promise<nodemailer.Transporter> | null = null;

const getTransporter = () => {
    if (!transporterPromise) {
        transporterPromise = createTransporter();
    }
    return transporterPromise;
};

export const sendEmail = async (to: string, subject: string, html: string) => {
    try {
        const transporter = await getTransporter();

        const info = await transporter.sendMail({
            from: '"ThreadPro Support" <support@threadpro.com>',
            to,
            subject,
            html,
        });

        console.log(`Email sent: ${info.messageId}`);
        // Preview only available when sending through an Ethereal account
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(`Preview URL: ${previewUrl}`);
        }

        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        // Don't throw error to prevent blocking main flow
        return null;
    }
};

export const sendWelcomeEmail = async (email: string, name: string) => {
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
    return sendEmail(email, subject, html);
};

export const sendOrderConfirmation = async (email: string, orderId: string, total: number, items: any[]) => {
    const subject = `Order Confirmation #${orderId}`;
    const itemsHtml = items.map(item => `
        <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
            <strong>${item.product?.name || 'Custom Product'}</strong> x ${item.quantity}<br>
            $${item.price.toFixed(2)}
        </div>
    `).join('');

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
    return sendEmail(email, subject, html);
};

export const sendPaymentReceipt = async (email: string, orderId: string, amount: number) => {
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
    return sendEmail(email, subject, html);
};

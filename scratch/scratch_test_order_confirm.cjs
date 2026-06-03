const nodemailer = require('nodemailer');

const SMTP_HOST = 'smtp.gmail.com';
const SMTP_PORT = 587;
const SMTP_USER = 'iamriyashyder@gmail.com';
const SMTP_PASS = 'xrlh htvl yddz niwg';
const FROM_EMAIL = 'iamriyashyder@gmail.com';
const TO_EMAIL = 'sheikriyas92@gmail.com';

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: false,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
    },
    connectionTimeout: 20000,
});

async function run() {
    // Replicate shippingDetails fallback setup from payment.controller.ts
    // Where shippingDetails is session.customer_details (which has address: null)
    const session = {
        customer_details: {
            name: "Test Customer",
            email: "sheikriyas92@gmail.com",
            address: null // null address
        },
        shipping_details: null,
        amount_total: 1500,
        currency: "inr"
    };

    const shippingDetails = session.shipping_details || session.customer_details;
    const currency = session.currency;
    const orderId = "6A1F12E9";
    const productName = "Custom T-Shirt, Custom Phone Case";
    const formattedAmount = (session.amount_total / 100).toFixed(2);
    const designPreview = null;

    console.log("Generating html template...");
    
    // Exact same template logic we updated in emailService.ts
    const htmlContent = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #10b981;">Thank You for Your Order!</h1>
                <p style="color: #666;">We're high-fiving our screens because you chose Printy Glory!</p>
            </div>
            
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="margin-top: 0; color: #111827;">Order Summary</h3>
                <p><strong>Order ID:</strong> #${orderId}</p>
                <p><strong>Product:</strong> ${productName}</p>
                <p><strong>Total Paid:</strong> ${currency.toUpperCase()} ${formattedAmount}</p>
            </div>
            
            ${(shippingDetails && shippingDetails.address) ? `
            <div style="margin-bottom: 20px;">
                <h3 style="color: #111827;">Shipping To:</h3>
                <p style="color: #4b5563; line-height: 1.5;">
                    ${shippingDetails.name || ''}<br/>
                    ${shippingDetails.address.line1 || ''}${shippingDetails.address.line2 ? `, ${shippingDetails.address.line2}` : ''}<br/>
                    ${shippingDetails.address.city || ''}, ${shippingDetails.address.state || ''} ${shippingDetails.address.postal_code || ''}<br/>
                    ${shippingDetails.address.country || ''}
                </p>
            </div>
            ` : (shippingDetails && shippingDetails.name) ? `
            <div style="margin-bottom: 20px;">
                <h3 style="color: #111827;">Customer Details:</h3>
                <p style="color: #4b5563; line-height: 1.5;">
                    <strong>Name:</strong> ${shippingDetails.name}
                </p>
            </div>
            ` : ''}

            <div style="text-align: center; border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
                <p style="color: #9ca3af; font-size: 14px;">If you have any questions, just reply to this email.</p>
                <p style="color: #10b981; font-weight: bold;">Stay Awesome!</p>
            </div>
        </div>
    `;

    console.log("Sending email...");
    const info = await transporter.sendMail({
        from: `"Printy Glory" <${FROM_EMAIL}>`,
        to: TO_EMAIL,
        bcc: FROM_EMAIL,
        subject: `Order Confirmed! #${orderId}`,
        html: htmlContent,
    });
    console.log("Email sent successfully!");
    console.log("Message ID:", info.messageId);
}

run().catch(err => {
    console.error("Failed to send order email:", err);
});

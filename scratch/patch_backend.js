const fs = require('fs');
const path = require('path');

const backendDir = 'c:\\printy-glory-nodejs-final\\printy-glory-supabase-backend';

// 1. Update Order.ts
const orderFile = path.join(backendDir, 'src/models/Order.ts');
let orderContent = fs.readFileSync(orderFile, 'utf8');
if (!orderContent.includes('rejectionReason:')) {
    orderContent = orderContent.replace('approvalImage: String, // Mockup image sent by admin for user approval', 'approvalImage: String, // Mockup image sent by admin for user approval\n    rejectionReason: String, // Comments from customer if rejected');
    fs.writeFileSync(orderFile, orderContent);
    console.log('Updated Order.ts');
}

// 2. Update order.controller.ts
const orderControllerFile = path.join(backendDir, 'src/controllers/order.controller.ts');
let orderCtrlContent = fs.readFileSync(orderControllerFile, 'utf8');
if (orderCtrlContent.includes('const { reason } = req.body; // Optional rejection reason') && !orderCtrlContent.includes('rejectionReason: reason')) {
    orderCtrlContent = orderCtrlContent.replace(
        '{ approvalStatus: "rejected", status: "rejected_by_customer" }',
        '{ approvalStatus: "rejected", status: "rejected_by_customer", rejectionReason: reason }'
    );
    fs.writeFileSync(orderControllerFile, orderCtrlContent);
    console.log('Updated order.controller.ts');
}

// 3. Update adminOrders.controller.ts
const adminOrdersFile = path.join(backendDir, 'src/controllers/adminOrders.controller.ts');
let adminOrdersContent = fs.readFileSync(adminOrdersFile, 'utf8');
if (!adminOrdersContent.includes('rejectionReason: ""')) {
    adminOrdersContent = adminOrdersContent.replace(
        'approvalStatus: "pending",\n        status: "awaiting_approval"',
        'approvalStatus: "pending",\n        status: "awaiting_approval",\n        rejectionReason: "" // Clear any previous rejection reasons'
    );
    fs.writeFileSync(adminOrdersFile, adminOrdersContent);
    console.log('Updated adminOrders.controller.ts');
}

const fs = require('fs');
const path = require('path');

const backendDir = 'c:\\printy-glory-nodejs-final\\printy-glory-supabase-backend';

// Update adminOrders.controller.ts
const adminOrdersFile = path.join(backendDir, 'src/controllers/adminOrders.controller.ts');
let adminOrdersContent = fs.readFileSync(adminOrdersFile, 'utf8');

adminOrdersContent = adminOrdersContent.replace(
    'res.status(500).json({ success: false, message: "Error requesting approval" });',
    'console.error("Approval Error:", error);\n    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Error requesting approval" });'
);
fs.writeFileSync(adminOrdersFile, adminOrdersContent);
console.log('Updated adminOrders.controller.ts to return error message');

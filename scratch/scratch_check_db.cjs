const dns = require('dns');
dns.setServers(["8.8.8.8", "8.8.4.4"]);

global.crypto = require('crypto');
const mongoose = require('mongoose');

const uri = "mongodb+srv://iamriyashyder_db_user:Y1vzmeIEojXAAtu8@cluster0.6vaihey.mongodb.net/";

async function run() {
    await mongoose.connect(uri);
    console.log("Connected to DB");
    
    // Get orders
    const orders = await mongoose.connection.db.collection('orders').find().sort({createdAt: -1}).limit(5).toArray();
    console.log("Recent Orders count:", orders.length);
    orders.forEach(o => {
        console.log(`Order ID: ${o._id}, Email: ${o.customer_email}, Total: ${o.total_amount}, Status: ${o.status}, CreatedAt: ${o.createdAt}`);
    });
    
    await mongoose.disconnect();
}

run().catch(console.error);

const fs = require('fs');
const path = require('path');

const backendDir = 'c:\\printy-glory-nodejs-final\\printy-glory-supabase-backend';
const serverFile = path.join(backendDir, 'src/server.ts');
let serverContent = fs.readFileSync(serverFile, 'utf8');

// Replace the untyped middleware with typed middleware
serverContent = serverContent.replace(
  'app.use((err, req, res, next) => {',
  'app.use((err: any, req: any, res: any, next: any) => {'
);

fs.writeFileSync(serverFile, serverContent);
console.log('Fixed types in global error handler in server.ts');

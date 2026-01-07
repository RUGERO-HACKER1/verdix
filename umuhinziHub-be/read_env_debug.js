const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '.env');
try {
  const data = fs.readFileSync(envPath, 'utf8');
  console.log('---ENV_START---');
  console.log(data);
  console.log('---ENV_END---');
} catch (err) {
  console.error(err);
}

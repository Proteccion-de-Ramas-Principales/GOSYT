const http = require('http');

const token = 'sqp_8210891555e48a15eb2162b51c7064c9e4ae9cff';
const auth = Buffer.from(`${token}:`).toString('base64');

const options = {
  hostname: 'localhost',
  port: 9000,
  path: '/api/issues/search?componentKeys=gosyt&resolved=false&impacts=RELIABILITY',
  method: 'GET',
  headers: {
    'Authorization': `Basic ${auth}`
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log(`TOTAL RELIABILITY ISSUES: ${response.total}\n`);
      response.issues.forEach((issue, index) => {
        console.log(`${index + 1}. [${issue.severity}] - File: ${issue.component.replace('gosyt:', '')} (Line ${issue.line})`);
        console.log(`   Message: ${issue.message}`);
        console.log(`   Rule: ${issue.rule}\n`);
      });
    } catch (e) {
      console.error("Failed to parse JSON response", e);
    }
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.end();

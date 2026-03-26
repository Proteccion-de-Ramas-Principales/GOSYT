const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function getAllFiles(dirPath, arrayOfFiles) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles || [];
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];
  files.forEach(function(file) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        arrayOfFiles.push(fullPath);
      }
    }
  });
  return arrayOfFiles;
}

const allFeaturesFiles = getAllFiles(path.join(srcDir, 'features'));

let fixedCount = 0;

allFeaturesFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // Fix the prefix anomalies
  const regex = /(['"\`])@\/features\/(contexts|utils|services|lib|types|hooks\/api|config)\//g;
  content = content.replace(regex, '$1@/$2/');

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    fixedCount++;
    console.log(`Fixed anomaly in: ${file}`);
  }
});

console.log(`Successfully fixed ${fixedCount} anomalies!`);

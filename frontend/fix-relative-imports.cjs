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

const featuresDir = path.join(srcDir, 'features');
const allFeatureFiles = getAllFiles(featuresDir);

let fixedCount = 0;

allFeatureFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // Find all relative imports
  // e.g. from "../../utils/something"
  // or importXYZ from "../components/xyz"
  const regex = /from\s+(['"])([.]{2,}\/.*?)['"]/g;
  
  content = content.replace(regex, (match, quote, relativePath) => {
    // Resolve the relative path relative to the current file's directory
    const fileDir = path.dirname(file);
    const resolvedPath = path.resolve(fileDir, relativePath);
    
    // If the resolved path points inside src/, we can convert it to @/
    if (resolvedPath.startsWith(srcDir)) {
      // Create the alias path by replacing src/ with @/
      // Use posix separators
      let aliasPath = resolvedPath.replace(srcDir, '@').replace(/\\/g, '/');
      return `from ${quote}${aliasPath}${quote}`;
    }
    
    return match; // return unmodified if outside src (rare)
  });

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    fixedCount++;
    console.log(`Fixed relative imports in: ${file}`);
  }
});

console.log(`Successfully converted relative to absolute imports in ${fixedCount} feature files!`);

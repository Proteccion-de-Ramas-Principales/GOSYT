const fs = require('fs');
const path = require('path');

try {
  const srcDir = path.join(__dirname, 'src');

  const moveMap = [
    { old: 'hooks/api/useAuthApi.ts', new: 'features/auth/api/useAuthApi.ts' },
    { old: 'components/work-orders', new: 'features/work-orders/components' },
    { old: 'hooks/api/useOrdersApi.ts', new: 'features/work-orders/api/useOrdersApi.ts' },
    { old: 'hooks/useOrders.ts', new: 'features/work-orders/hooks/useOrders.ts' },
    { old: 'pages/dashboard/OrdersPage.tsx', new: 'features/work-orders/pages/OrdersPage.tsx' },
    { old: 'components/employees', new: 'features/employees/components' },
    { old: 'hooks/useUsers.ts', new: 'features/employees/hooks/useUsers.ts' },
    { old: 'pages/dashboard/UploadEmployees.tsx', new: 'features/employees/pages/UploadEmployees.tsx' },
    { old: 'pages/dashboard/ViewEmployees.tsx', new: 'features/employees/pages/ViewEmployees.tsx' },
    { old: 'hooks/api/useStripeApi.ts', new: 'features/subscriptions/api/useStripeApi.ts' },
    { old: 'hooks/useStripe.ts', new: 'features/subscriptions/hooks/useStripe.ts' },
    { old: 'pages/dashboard/BillingPanel.tsx', new: 'features/subscriptions/pages/BillingPanel.tsx' },
    { old: 'pages/dashboard/UpgradePlanPage.tsx', new: 'features/subscriptions/pages/UpgradePlanPage.tsx' },
    { old: 'pages/payment', new: 'features/subscriptions/pages/payment' },
    { old: 'components/profile', new: 'features/profile/components' },
    { old: 'pages/dashboard/ProfilePage.tsx', new: 'features/profile/pages/ProfilePage.tsx' },
    { old: 'components/dashboard', new: 'features/dashboard/components' },
    { old: 'pages/dashboard/HomeDashboard.tsx', new: 'features/dashboard/pages/HomeDashboard.tsx' },
  ];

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

  const allFiles = getAllFiles(srcDir);

  allFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let originalContent = content;

    moveMap.forEach(mapping => {
      let oldPathParts = mapping.old.replace('.ts', '').replace('.tsx', '');
      oldPathParts = oldPathParts.split('/').join('\\/');
      const regexStr = `(['"\`])(?:(?:\\\\.|\\\\/)+|@\\\\/|@\\/|\\.\\/|\\.\\.\\/)*${oldPathParts}(.*?)\\1`;
      const regex = new RegExp(regexStr, 'g');
      const newPathBase = mapping.new.replace('.ts', '').replace('.tsx', '');
      content = content.replace(regex, (match, quote, rest) => {
        return `${quote}@/${newPathBase}${rest}${quote}`;
      });
    });

    if (content !== originalContent) {
      fs.writeFileSync(file, content, 'utf8');
      console.log(`Updated imports in: ${file}`);
    }
  });

  moveMap.forEach(mapping => {
    const oldFullPath = path.join(srcDir, mapping.old);
    const newFullPath = path.join(srcDir, mapping.new);
    if (fs.existsSync(oldFullPath)) {
      const newDir = path.dirname(newFullPath);
      if (!fs.existsSync(newDir)) fs.mkdirSync(newDir, { recursive: true });
      fs.renameSync(oldFullPath, newFullPath);
      console.log(`Moved: ${mapping.old} -> ${mapping.new}`);
    }
  });
  console.log('FDA Refactor Script Completed Successfully!');
} catch(err) {
  fs.writeFileSync(path.join(__dirname, 'error-cjs.log'), err.stack || err.message, 'utf8');
  console.log('Script failed. Error written to error-cjs.log');
  process.exit(1);
}

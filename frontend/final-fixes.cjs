const fs = require('fs');
const path = require('path');

const fileReplacements = [
  {
    file: 'src/features/dashboard/components/Header.tsx',
    replace: [
      { from: '@/features/dashboard/common/ImageWithFallback', to: '@/components/common/ImageWithFallback' }
    ]
  },
  {
    file: 'src/features/employees/components/ContainerCard.tsx',
    replace: [
      { from: '@/features/employees/profile/MainForm', to: '@/features/profile/components/MainForm' },
      { from: '@/features/employees/common/Modal', to: '@/components/common/Modal' }
    ]
  },
  {
    file: 'src/features/employees/hooks/useUsers.ts',
    replace: [
      { from: '@/lib/swal', to: '@/services/swal' }
    ]
  },
  {
    file: 'src/features/employees/pages/UploadEmployees.tsx',
    replace: [
      { from: '@/lib/swal', to: '@/services/swal' }
    ]
  },
  {
    file: 'src/features/employees/pages/ViewEmployees.tsx',
    replace: [
      { from: 'const { employees } = useAuth();', to: 'useAuth(); // employees unused here' }
    ]
  },
  {
    file: 'src/features/profile/components/MainForm.tsx',
    replace: [
      { from: 'avatarFile,', to: '' } // Removes the unused avatarFile
    ]
  },
  {
    file: 'src/features/subscriptions/api/useStripeApi.ts',
    replace: [
      { from: 'from "./useApiExecutor"', to: 'from "@/hooks/api/useApiExecutor"' }
    ]
  }
];

let fixed = 0;
fileReplacements.forEach(({ file, replace }) => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    replace.forEach(({ from, to }) => {
      content = content.replace(from, to);
    });
    fs.writeFileSync(fullPath, content, 'utf8');
    fixed++;
  } else {
    console.log(`File not found: ${fullPath}`);
  }
});
console.log(`Fixed ${fixed} files perfectly.`);

const fs = require('fs');
const path = require('path');

const pagesDir = path.join(process.cwd(), 'src', 'pages');
const compDir = path.join(process.cwd(), 'src', 'components');

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const patches = [
    [/bg-white(?!\s*dark:bg-)/g, 'bg-white dark:bg-slate-800'],
    [/bg-slate-50(?!\s*dark:bg-)/g, 'bg-slate-50 dark:bg-slate-900'],
    [/border-gray-100(?!\s*dark:border-)/g, 'border-gray-100 dark:border-slate-700'],
    [/border-gray-200(?!\s*dark:border-)/g, 'border-gray-200 dark:border-slate-600'],
    [/text-gray-900(?!\s*dark:text-)/g, 'text-gray-900 dark:text-white'],
    [/text-gray-800(?!\s*dark:text-)/g, 'text-gray-800 dark:text-gray-100'],
    [/text-gray-600(?!\s*dark:text-)/g, 'text-gray-600 dark:text-gray-300'],
    [/text-gray-500(?!\s*dark:text-)/g, 'text-gray-500 dark:text-gray-400'],
    [/bg-gray-100(?!\s*dark:bg-)/g, 'bg-gray-100 dark:bg-slate-700'],
    [/bg-gray-50(?!\s*dark:bg-)/g, 'bg-gray-50 dark:bg-slate-800']
  ];

  let newContent = content;
  patches.forEach(([pattern, replacement]) => {
    newContent = newContent.replace(pattern, replacement);
  });

  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log('Patched', filePath);
  }
}

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      patchFile(fullPath);
    }
  }
}

walk(pagesDir);
walk(compDir);

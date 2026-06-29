const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');
const compDir = path.join(__dirname, 'src', 'components');

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace bg-white without dark:bg-slate-800
  // Instead of regex negative lookahead which is tricky, we can just replace bg-white with bg-white dark:bg-slate-800
  // But wait, if it already has dark:bg-slate-800, we don't want bg-white dark:bg-slate-800 dark:bg-slate-800
  
  // First, normalize to remove any existing dark mode we are about to add to avoid duplicates
  content = content.replace(/dark:bg-slate-800/g, '');
  content = content.replace(/dark:bg-slate-900/g, '');
  content = content.replace(/dark:border-slate-700/g, '');
  content = content.replace(/dark:text-white/g, '');
  
  // We don't want to replace generic things if they might be something else...
  // ACTUALLY, a much safer regex:
  // Find bg-white, if NOT followed by dark:bg-slate, add it.
  
  // This is much safer:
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
    } else if (fullPath.endsWith('.tsx')) {
      patchFile(fullPath);
    }
  }
}

walk(pagesDir);
walk(compDir);

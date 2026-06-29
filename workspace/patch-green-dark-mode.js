const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('src');
let changedFiles = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace dark:text-green-300, dark:text-green-400, dark:text-green-500, dark:text-green-[anything] with dark:text-[#4ADE80]
  content = content.replace(/dark:text-green-[0-9a-z\/\[\]#]+/g, 'dark:text-[#4ADE80]');
  
  // Replace dark:text-main-deep with dark:text-[#4ADE80]
  content = content.replace(/dark:text-main-deep/g, 'dark:text-[#4ADE80]');

  // Add dark:text-[#4ADE80] to text-main-deep if not already having a dark:text-
  content = content.replace(/text-main-deep(?!\s*dark:text-)/g, 'text-main-deep dark:text-[#4ADE80]');

  // Add dark:text-[#4ADE80] to text-green-700, 800, 900 if not already having dark:text-
  content = content.replace(/text-green-([56789]00)(?!\s*dark:text-)/g, 'text-green-$1 dark:text-[#4ADE80]');
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    changedFiles++;
    console.log(`Updated ${file}`);
  }
}
console.log(`Done! Changed ${changedFiles} files.`);

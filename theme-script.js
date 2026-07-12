const fs = require('fs');
const path = require('path');

const replaceMap = {
  'bg-white': 'bg-white dark:bg-slate-900',
  'bg-slate-50': 'bg-slate-50 dark:bg-slate-800',
  'bg-slate-100': 'bg-slate-100 dark:bg-slate-800',
  'text-slate-800': 'text-slate-800 dark:text-slate-100',
  'text-slate-700': 'text-slate-700 dark:text-slate-200',
  'text-slate-600': 'text-slate-600 dark:text-slate-300',
  'text-slate-500': 'text-slate-500 dark:text-slate-400',
  'border-slate-200': 'border-slate-200 dark:border-slate-700',
  'border-slate-100': 'border-slate-100 dark:border-slate-700',
  'divide-slate-100': 'divide-slate-100 dark:divide-slate-700',
  'orange-': 'primary-'
};

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      let content = fs.readFileSync(p, 'utf8');
      let modified = false;
      
      // Do safe regex replacements
      for (const [key, value] of Object.entries(replaceMap)) {
        if (key === 'orange-') {
          // Replace all orange- with primary-
          const regex = new RegExp('orange-', 'g');
          if (regex.test(content)) {
            content = content.replace(regex, 'primary-');
            modified = true;
          }
        } else {
          // Replace full words only, avoiding replacing already replaced dark classes
          const regex = new RegExp(`\\b${key}\\b(?! dark:)`, 'g');
          if (regex.test(content)) {
            content = content.replace(regex, value);
            modified = true;
          }
        }
      }
      
      if (modified) {
        fs.writeFileSync(p, content);
      }
    }
  });
}

walk('./src');
console.log('Theme replacements complete.');

const fs = require('fs-extra');

fs.copySync('src/document/templates', 'dist/src/document/templates', {
  overwrite: true,
});
console.log('Templates copied successfully!');

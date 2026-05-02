const fs = require('fs');
const path = require('path');

const glob = (dir) => {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.resolve(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) results = results.concat(glob(file));
        else results.push(file);
    });
    return results;
};

const componentsDir = 'c:/Users/Lab/Desktop/HDMS/Frontend/src/components';
const configPath = 'c:/Users/Lab/Desktop/HDMS/Frontend/src/config';

const files = glob(componentsDir);

files.forEach(file => {
    if (!file.endsWith('.jsx')) return;
    let content = fs.readFileSync(file, 'utf8');
    
    if (content.includes('http://localhost:5000/api')) {
        let relPath = path.relative(path.dirname(file), configPath).replace(/\\/g, '/');
        if (!relPath.startsWith('.')) relPath = './' + relPath;
        
        const importLine = `import API_URL from '${relPath}';\n`;
        
        if (!content.includes('import API_URL')) {
            content = importLine + content;
        }
        
        // Replace 'http://localhost:5000/api/...' with `${API_URL}/...`
        // We need to handle both single quotes and backticks
        content = content.replace(/'http:\/\/localhost:5000\/api([^']*)'/g, '`${API_URL}$1`');
        content = content.replace(/`http:\/\/localhost:5000\/api([^`]*)`/g, '`${API_URL}$1`');
        
        fs.writeFileSync(file, content);
        console.log('Updated:', file);
    }
});

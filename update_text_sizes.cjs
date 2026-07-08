const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.jsx')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('resources/js/Pages');

files.forEach(f => {
    let content = fs.readFileSync(f, 'utf8');
    
    // Replace text-lg font-bold -> text-sm sm:text-base lg:text-lg font-bold
    content = content.replace(/className="text-lg font-bold/g, 'className="text-sm sm:text-base lg:text-lg font-bold');
    
    // Replace text-xl font-bold -> text-sm sm:text-lg lg:text-xl font-bold
    content = content.replace(/className="text-xl font-bold/g, 'className="text-sm sm:text-lg lg:text-xl font-bold');
    
    // Replace text-2xl font-bold -> text-base sm:text-xl lg:text-2xl font-bold
    // but not those that already have responsive classes
    content = content.replace(/className="text-2xl font-bold/g, 'className="text-base sm:text-xl lg:text-2xl font-bold');
    
    // Replace text-3xl font-bold -> text-lg sm:text-2xl lg:text-3xl font-bold
    content = content.replace(/className="text-3xl font-bold/g, 'className="text-lg sm:text-2xl lg:text-3xl font-bold');

    // Stat cards and similar elements
    content = content.replace(/className="text-lg sm:text-3xl font-black/g, 'className="text-base sm:text-2xl lg:text-3xl font-black');

    fs.writeFileSync(f, content);
});

console.log("Updated secondary text sizes for mobile view across all pages.");

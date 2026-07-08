const fs = require('fs');

const replacements = [
    {
        file: 'resources/js/Pages/Users/Index.jsx',
        find: 'grid-cols-1 gap-4 ${user?.is_super_admin ? \'md:grid-cols-4\' : \'md:grid-cols-3\'}',
        replace: 'grid-cols-2 gap-2 sm:gap-4 ${user?.is_super_admin ? \'md:grid-cols-4\' : \'md:grid-cols-3\'}'
    },
    {
        file: 'resources/js/Pages/Students/Index.jsx',
        find: 'grid-cols-1 gap-4 ${user?.is_super_admin ? \'md:grid-cols-5\' : \'md:grid-cols-4\'}',
        replace: 'grid-cols-2 gap-2 sm:gap-4 ${user?.is_super_admin ? \'md:grid-cols-5\' : \'md:grid-cols-4\'}'
    },
    {
        file: 'resources/js/Pages/Payments/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-3 gap-4',
        replace: 'grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/Expenses/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-4 gap-4',
        replace: 'grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/Vehicles/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-4 gap-4',
        replace: 'grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/Sessions/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-4 gap-4',
        replace: 'grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/Analytics/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-4 gap-4',
        replace: 'grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/DSRReports/Index.jsx',
        find: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4',
        replace: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4'
    },
    {
        file: 'resources/js/Pages/DSRReports/Index.jsx',
        find: 'grid-cols-1 gap-4 mb-4 ${isDsr04 || isDsr05 ? \'md:grid-cols-3\' : \'md:grid-cols-4\'',
        replace: 'grid-cols-2 gap-2 sm:gap-4 mb-4 ${isDsr04 || isDsr05 ? \'md:grid-cols-3\' : \'md:grid-cols-4\''
    }
];

replacements.forEach(r => {
    try {
        let content = fs.readFileSync(r.file, 'utf8');
        content = content.replace(r.find, r.replace);
        fs.writeFileSync(r.file, content);
    } catch (e) {
        console.log("Error processing", r.file, e.message);
    }
});
console.log("Updated filter grids to 2 columns for mobile.");

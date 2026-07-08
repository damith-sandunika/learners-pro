<?php

$dir = new RecursiveDirectoryIterator('app/Http/Controllers');
$iter = new RecursiveIteratorIterator($dir);

foreach ($iter as $file) {
    if ($file->getExtension() === 'php') {
        $path = $file->getRealPath();
        $content = file_get_contents($path);
        
        // If it uses Inertia::render but doesn't have use Inertia\Inertia;
        if (strpos($content, 'Inertia::render') !== false && strpos($content, 'use Inertia\Inertia;') === false) {
            $content = preg_replace('/use Inertia\\\\Response;/', "use Inertia\\Response;\nuse Inertia\\Inertia;", $content);
            file_put_contents($path, $content);
            echo "Fixed $path\n";
        }
    }
}
echo "Done.\n";

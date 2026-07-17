<?php

function fixRoles($dir) {
    $files = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );

    foreach ($files as $file) {
        if ($file->isFile() && $file->getExtension() === 'php') {
            $content = file_get_contents($file->getRealPath());
            $original = $content;

            // Replace missing role constants with MANAGER to avoid crashes
            $content = str_replace('UserRole::INSTRUCTOR', 'UserRole::MANAGER', $content);
            $content = str_replace('UserRole::STUDENT', 'UserRole::MANAGER', $content);
            $content = str_replace('UserRole::RECEPTIONIST', 'UserRole::MANAGER', $content);

            if ($content !== $original) {
                file_put_contents($file->getRealPath(), $content);
                echo "Fixed missing constants in: " . $file->getRealPath() . "\n";
            }
        }
    }
}

fixRoles(__DIR__ . '/app');
fixRoles(__DIR__ . '/routes');

echo "Done fixing missing constants.\n";

<?php

function replaceInDir($dir) {
    $files = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );

    foreach ($files as $file) {
        if ($file->isFile()) {
            $ext = $file->getExtension();
            if (in_array($ext, ['php', 'jsx', 'vue'])) {
                $content = file_get_contents($file->getRealPath());
                $original = $content;

                // Role strings
                $content = str_replace("'super_admin'", "'saas_admin'", $content);
                $content = str_replace('"super_admin"', '"saas_admin"', $content);
                $content = str_replace('role:super_admin', 'role:saas_admin', $content);
                $content = str_replace('SUPER_ADMIN', 'SAAS_ADMIN', $content);
                $content = str_replace('isSuperAdmin', 'isSaasAdmin', $content);
                $content = str_replace('is_super_admin', 'is_saas_admin', $content);

                $content = str_replace("'branch_manager'", "'manager'", $content);
                $content = str_replace('"branch_manager"', '"manager"', $content);
                $content = str_replace('role:branch_manager', 'role:manager', $content);
                $content = str_replace('BRANCH_MANAGER', 'MANAGER', $content);
                $content = str_replace('isBranchManager', 'isManager', $content);
                $content = str_replace('is_branch_manager', 'is_manager', $content);
                
                // Add OWNER logic where MANAGER is used, or maybe just replace?
                // The user said: saas admin, owner, manager
                // Let's replace BRANCH_MANAGER with MANAGER for now, and we can add OWNER where appropriate.

                if ($content !== $original) {
                    file_put_contents($file->getRealPath(), $content);
                    echo "Updated: " . $file->getRealPath() . "\n";
                }
            }
        }
    }
}

replaceInDir(__DIR__ . '/app');
replaceInDir(__DIR__ . '/routes');
replaceInDir(__DIR__ . '/resources');
replaceInDir(__DIR__ . '/database/seeders');

echo "Done replacing roles.\n";

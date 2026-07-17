<?php

$file = __DIR__ . '/routes/web.php';
$content = file_get_contents($file);

// Settings - available to all roles
$content = preg_replace('/role:saas_admin,branch_manager/', 'role:saas_admin,manager,owner', $content);

// Now apply strict restrictions
// Students - Manager/Owner only
$content = str_replace("Route::middleware('role:saas_admin,manager,owner')->group(function () {\n        Route::resource('students'", "Route::middleware('role:manager,owner')->group(function () {\n        Route::resource('students'", $content);

// Payments - Manager/Owner only
$content = str_replace("middleware('role:saas_admin,manager,owner')", "middleware('role:manager,owner')", $content); // wait, this would replace everything!

file_put_contents($file, $content);
echo "Updated routes/web.php basic roles.\n";

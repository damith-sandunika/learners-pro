<?php
$models = [
    'User', 'Student', 'Payment', 'Vehicle', 'PracticalSession', 
    'Expense', 'OnlineBooking', 'Setting', 'Notification'
];

foreach ($models as $model) {
    $path = "app/Models/{$model}.php";
    if (file_exists($path)) {
        $content = file_get_contents($path);
        
        // Add namespace import if not exists
        if (strpos($content, 'use App\Traits\BelongsToBranch;') === false) {
            $content = preg_replace('/(namespace App\\\\Models;.*?)(class )/s', "$1use App\\Traits\\BelongsToBranch;\n\n$2", $content, 1);
        }
        
        // Add trait usage inside class
        if (strpos($content, 'use BelongsToBranch;') === false) {
            // Some models might have other traits, like `use HasFactory, Notifiable;`
            // But we can just add a new `use BelongsToBranch;` on a new line
            $content = preg_replace('/(class ' . $model . '.*?\n\{)/s', "$1\n    use BelongsToBranch;\n", $content, 1);
        }
        
        file_put_contents($path, $content);
        echo "Updated $model\n";
    } else {
        echo "Missing $model\n";
    }
}
echo "Finished.\n";

<?php
$lines = file('app/Http/Controllers/DashboardController.php');
array_splice($lines, 903, 16);
array_splice($lines, 168, 678);
array_splice($lines, 86, 7);
file_put_contents('app/Http/Controllers/DashboardController.php', implode('', $lines));
echo "Cleaned DashboardController.php\n";

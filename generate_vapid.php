<?php

require __DIR__.'/vendor/autoload.php';

use Minishlink\WebPush\VAPID;

$keys = VAPID::createVapidKeys();

echo "FCM_VAPID_PUBLIC_KEY=" . $keys['publicKey'] . "\n";
echo "FCM_VAPID_PRIVATE_KEY=" . $keys['privateKey'] . "\n";

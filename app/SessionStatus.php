<?php

namespace App;

/**
 * Session Status Enum
 * 
 * Defines the possible statuses for practical sessions.
 * 
 * @package App
 */
enum SessionStatus: string
{
    case SCHEDULED = 'Scheduled';
    case COMPLETED = 'Completed';
    case CANCELED = 'Canceled';
}

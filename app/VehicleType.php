<?php

namespace App;

/**
 * Vehicle Type Enum
 * 
 * Defines the transmission types available for vehicles.
 * 
 * @package App
 */
enum VehicleType: string
{
    case MANUAL = 'Manual';
    case AUTO = 'Auto';
}

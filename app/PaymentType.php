<?php

namespace App;

/**
 * Payment Type Enumeration
 * 
 * Defines all available payment types in the system.
 * Used to categorize different payment methods.
 * 
 * @package App
 */
enum PaymentType: string
{
    case CASH = 'cash';
    case BANK_TRANSFER = 'bank_transfer';
    case CREDIT_CARD = 'credit_card';
    case DEBIT_CARD = 'debit_card';
    case MOBILE_MONEY = 'mobile_money';
    case CHEQUE = 'cheque';

    /**
     * Get all payment type values as an array
     * 
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Get payment type label for display
     * 
     * @return string
     */
    public function label(): string
    {
        return match ($this) {
            self::CASH => 'Cash',
            self::BANK_TRANSFER => 'Bank Transfer',
            self::CREDIT_CARD => 'Credit Card',
            self::DEBIT_CARD => 'Debit Card',
            self::MOBILE_MONEY => 'Mobile Money',
            self::CHEQUE => 'Cheque',
        };
    }
}

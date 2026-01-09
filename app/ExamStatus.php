<?php

namespace App;

/**
 * Exam Status Enum
 * 
 * Defines the possible statuses for student exams.
 * 
 * @package App
 */
enum ExamStatus: string
{
    case PENDING = 'Pending';
    case PASSED = 'Passed';
    case FAILED = 'Failed';
}

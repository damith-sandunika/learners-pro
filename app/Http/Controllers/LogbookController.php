<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentLogbook;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Logbook Controller
 * 
 * Handles student logbook entries (instructor feedback and progress notes).
 * Instructors can only add notes for students in their own branch.
 * 
 * @package App\Http\Controllers
 */
class LogbookController extends Controller
{
    /**
     * Store a new logbook entry for a student.
     * 
     * Validates that the instructor belongs to the same branch as the student.
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function store(Request $request, Student $student): RedirectResponse
    {
        // Validate the request
        $request->validate([
            'skills_covered' => ['required', 'array', 'min:1'],
            'skills_covered.*' => ['string', 'max:100'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'instructor_comments' => ['nullable', 'string', 'max:2000'],
            'date' => ['required', 'date', 'before_or_equal:today'],
        ], [
            'skills_covered.required' => 'At least one skill covered is required.',
            'skills_covered.array' => 'Skills covered must be an array.',
            'skills_covered.min' => 'At least one skill must be selected.',
            'skills_covered.*.max' => 'Each skill name cannot exceed 100 characters.',
            'rating.required' => 'Rating is required.',
            'rating.integer' => 'Rating must be a number.',
            'rating.min' => 'Rating must be at least 1.',
            'rating.max' => 'Rating cannot exceed 5.',
            'instructor_comments.max' => 'Instructor comments cannot exceed 2000 characters.',
            'date.required' => 'Date is required.',
            'date.date' => 'Invalid date format.',
            'date.before_or_equal' => 'Date cannot be in the future.',
        ]);

        try {
            $user = Auth::user();

            // SECURITY: Verify that the instructor belongs to the same branch as the student
            // Super admins can add logbook entries for any student
            if (!$user->isSuperAdmin()) {
                if ($user->branch_id !== $student->branch_id) {
                    return redirect()
                        ->back()
                        ->with('error', 'You can only add logbook entries for students in your branch.');
                }
            }

            // Create logbook entry
            $logbook = StudentLogbook::create([
                'student_id' => $student->id,
                'instructor_id' => $user->id,
                'skills_covered' => $request->skills_covered,
                'rating' => $request->rating,
                'instructor_comments' => $request->instructor_comments,
                'date' => $request->date,
            ]);

            return redirect()
                ->back()
                ->with('success', 'Logbook entry added successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to add logbook entry: ' . $e->getMessage());
        }
    }
}

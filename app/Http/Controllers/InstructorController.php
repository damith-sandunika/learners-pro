<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\PracticalSession;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Instructor Controller
 * 
 * Handles instructor-specific pages like logbook and salary history.
 * 
 * @package App\Http\Controllers
 */
class InstructorController extends Controller
{
    /**
     * Display instructor logbook page.
     * 
     * Shows list of students assigned to the instructor.
     * 
     * @param Request $request
     * @return Response
     */
    public function logbook(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isInstructor()) {
            abort(403, 'Only instructors can access this page.');
        }

        // Get students assigned to this instructor through practical sessions
        $studentIds = PracticalSession::where('instructor_id', $user->id)
            ->distinct()
            ->pluck('student_id')
            ->toArray();

        // Get students from the instructor's branch
        // If instructor has sessions with students, show those; otherwise show all branch students
        $studentsQuery = Student::where('branch_id', $user->branch_id);
        
        if (!empty($studentIds)) {
            // Include both students from sessions and all branch students
            $studentsQuery->where(function($query) use ($studentIds) {
                $query->whereIn('id', $studentIds)
                      ->orWhere('branch_id', auth()->user()->branch_id);
            });
        }
        
        $students = $studentsQuery
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'nic', 'license_category', 'current_step', 'branch_id']);

        return Inertia::render('Instructor/Logbook', [
            'students' => $students,
        ]);
    }
}


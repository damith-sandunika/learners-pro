<?php

namespace App\Http\Controllers;

use App\Models\OnlineBooking;
use App\Models\Notification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OnlineBookingController extends Controller
{
    /**
     * Display a listing of online bookings.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        
        $query = OnlineBooking::with(['student', 'studentRecord', 'branch'])->orderBy('created_at', 'desc');
        
        if (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }

        $bookings = $query->paginate(15);

        return Inertia::render('Sessions/OnlineBookings', [
            'bookings' => $bookings
        ]);
    }

    /**
     * Store a newly created online booking in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'booking_date' => 'required|date|after_or_equal:today',
            'booking_time' => 'required',
        ]);

        $student = auth()->user();

        $booking = OnlineBooking::create([
            'student_id' => $student->id,
            'branch_id' => $student->branch_id,
            'booking_date' => $request->booking_date,
            'booking_time' => $request->booking_time,
        ]);

        // Create a notification for Branch Managers
        Notification::create([
            'title' => 'New Online Booking Request',
            'message' => "Student {$student->name} has requested an online booking on {$booking->booking_date->format('M d, Y')} at {$booking->booking_time}.",
            'created_by' => $student->id,
            'target_roles' => ['Branch Manager'],
            'target_role' => 'Branch Manager' // Legacy fallback
        ]);

        return back()->with('success', 'Booking requested successfully.');
    }
}

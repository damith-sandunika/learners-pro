<?php

namespace App\Console\Commands;

use App\Models\Student;
use App\Models\Vehicle;
use App\Services\PushNotificationService;
use App\Services\FcmNotificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SendPushNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'push:send-scheduled';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send scheduled push notifications for vehicle expirations and exam/trial reminders';

    protected PushNotificationService $pushService;
    protected FcmNotificationService $fcmService;

    public function __construct(PushNotificationService $pushService, FcmNotificationService $fcmService)
    {
        parent::__construct();
        $this->pushService = $pushService;
        $this->fcmService = $fcmService;
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Sending scheduled push notifications...');

        // Send vehicle expiration alerts
        $this->sendVehicleExpirationAlerts();

        // Send exam/trial date reminders
        $this->sendExamTrialReminders();

        $this->info('Push notifications sent successfully.');
        return Command::SUCCESS;
    }

    /**
     * Send push notifications for vehicle document expirations
     */
    protected function sendVehicleExpirationAlerts(): void
    {
        $today = \Carbon\Carbon::today();
        $alertDays = [7, 3, 1];
        
        $vehicles = Vehicle::where('is_active', true)->get();

        foreach ($vehicles as $vehicle) {
            $alerts = [];

            // Check license expiry
            if ($vehicle->license_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->license_expiry), false);
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'type' => 'License',
                        'days' => $daysUntilExpiry,
                        'date' => $vehicle->license_expiry->format('Y-m-d'),
                    ];
                }
            }

            // Check insurance expiry
            if ($vehicle->insurance_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->insurance_expiry), false);
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'type' => 'Insurance',
                        'days' => $daysUntilExpiry,
                        'date' => $vehicle->insurance_expiry->format('Y-m-d'),
                    ];
                }
            }

            // Check emission test expiry
            if ($vehicle->emission_test_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->emission_test_expiry), false);
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'type' => 'Emission Test',
                        'days' => $daysUntilExpiry,
                        'date' => $vehicle->emission_test_expiry->format('Y-m-d'),
                    ];
                }
            }

            // Send alerts to Super Admin and Branch Manager
            if (!empty($alerts)) {
                foreach ($alerts as $alert) {
                    $title = "Vehicle Document Expiring: {$vehicle->vehicle_number}";
                    $body = "{$alert['type']} expires in {$alert['days']} day(s) on {$alert['date']}";
                    
                    // Send to Super Admin (both Web Push and FCM)
                    $this->pushService->sendToRole(
                        'super_admin',
                        $title,
                        $body,
                        ['url' => route('vehicles.show', $vehicle->id), 'type' => 'vehicle_expiry']
                    );
                    $this->fcmService->sendToRole(
                        'super_admin',
                        $title,
                        $body,
                        ['url' => route('vehicles.show', $vehicle->id), 'type' => 'vehicle_expiry']
                    );

                    // Send to Branch Manager of vehicle's branch
                    if ($vehicle->branch_id) {
                        $branchManagers = \App\Models\User::where('branch_id', $vehicle->branch_id)
                            ->whereHas('role', function ($q) {
                                $q->where('value', 'branch_manager');
                            })
                            ->pluck('id')
                            ->toArray();

                        if (!empty($branchManagers)) {
                            $this->pushService->sendToUsers(
                                $branchManagers,
                                $title,
                                $body,
                                ['url' => route('vehicles.show', $vehicle->id), 'type' => 'vehicle_expiry']
                            );
                            $this->fcmService->sendToUsers(
                                $branchManagers,
                                $title,
                                $body,
                                ['url' => route('vehicles.show', $vehicle->id), 'type' => 'vehicle_expiry']
                            );
                        }
                    }
                }
            }
        }
    }

    /**
     * Send push notifications for exam/trial date reminders (2 days before)
     */
    protected function sendExamTrialReminders(): void
    {
        $today = \Carbon\Carbon::today();
        $reminderDate = $today->copy()->addDays(2);

        // Exam date reminders
        $studentsWithExam = Student::whereDate('written_exam_date', $reminderDate->format('Y-m-d'))
            ->whereNotNull('written_exam_date')
            ->get();

        foreach ($studentsWithExam as $student) {
            $title = "Exam Reminder: {$student->full_name}";
            $body = "Your written exam is scheduled in 2 days on {$student->written_exam_date->format('F d, Y')}";
            
            $userId = $student->user_id ?? 0;
            if ($userId > 0) {
                $this->pushService->sendToUser(
                    $userId,
                    $title,
                    $body,
                    ['url' => route('student.progress'), 'type' => 'exam_reminder']
                );
                $this->fcmService->sendToUser(
                    $userId,
                    $title,
                    $body,
                    ['url' => route('student.progress'), 'type' => 'exam_reminder']
                );
            }
        }

        // Trial date reminders
        $studentsWithTrial = Student::whereDate('trial_date', $reminderDate->format('Y-m-d'))
            ->whereNotNull('trial_date')
            ->get();

        foreach ($studentsWithTrial as $student) {
            $title = "Trial Reminder: {$student->full_name}";
            $body = "Your practical trial is scheduled in 2 days on {$student->trial_date->format('F d, Y')}";
            
            $userId = $student->user_id ?? 0;
            if ($userId > 0) {
                $this->pushService->sendToUser(
                    $userId,
                    $title,
                    $body,
                    ['url' => route('student.progress'), 'type' => 'trial_reminder']
                );
                $this->fcmService->sendToUser(
                    $userId,
                    $title,
                    $body,
                    ['url' => route('student.progress'), 'type' => 'trial_reminder']
                );
            }
        }
    }
}

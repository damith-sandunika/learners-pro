<?php

namespace App\Actions\Students;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

class UpdateStudentDocumentsAction
{
    private const PURGE_FIELDS = [
        'profile_picture',
        'nic_copy_path',
        'medical_report_path',
        'application_form_path',
    ];

    public function handleUploadsAndVerification(Request $request, Student $student): void
    {
        $fileMap = [
            'nic_copy' => ['column' => 'nic_copy_path', 'prefix' => 'nic'],
            'medical_report' => ['column' => 'medical_report_path', 'prefix' => 'medical'],
            'application_form' => ['column' => 'application_form_path', 'prefix' => 'application'],
        ];

        $dirty = false;
        foreach ($fileMap as $input => $meta) {
            if ($request->hasFile($input)) {
                $student->{$meta['column']} = $this->compressAndSave(
                    $request->file($input),
                    $meta['prefix'],
                    $student->id
                );
                $dirty = true;
            }
        }

        $verifyFlags = [
            'nic_front_verified',
            'nic_back_verified',
            'medical_report_verified',
            'application_form_verified',
        ];

        foreach ($verifyFlags as $flag) {
            if ($request->has($flag)) {
                $student->$flag = $request->boolean($flag);
                $dirty = true;
            }
        }

        if (
            $student->nic_front_verified
            && $student->nic_back_verified
            && $student->medical_report_verified
            && $student->application_form_verified
            && $student->current_step === 'registration'
        ) {
            $student->current_step = 'written_exam';
            $dirty = true;
        }

        if ($dirty) {
            $student->save();
        }
    }

    public function handleArchiving(Request $request, Student $student): void
    {
        if ($request->has('license_picked_up')) {
            $wasPickedUp = $student->license_picked_up;
            $student->license_picked_up = $request->boolean('license_picked_up');

            if ($student->license_picked_up && !$wasPickedUp) {
                $student->license_pickup_date ??= now();
                $student->is_archived = true;
                $student->archived_at = now();
                $this->purgePhysicalFiles($student);
            }
            $student->save();
        }

        if ($request->has('is_archived') && !$student->license_picked_up) {
            $wasArchived = $student->is_archived;
            $student->is_archived = $request->boolean('is_archived');

            if ($student->is_archived && !$wasArchived) {
                $student->archived_at = now();
                $this->purgePhysicalFiles($student);
            } elseif (!$student->is_archived) {
                $student->archived_at = null;
            }
            $student->save();
        }
    }

    private function compressAndSave($file, string $prefix, int $studentId): string
    {
        if (!str_starts_with((string) $file->getMimeType(), 'image/')) {
            $filename = time() . "_{$prefix}_{$studentId}." . $file->getClientOriginalExtension();
            return $file->storeAs('student_documents', $filename, 'public');
        }

        $manager = new ImageManager(new Driver());
        $filename = time() . "_{$prefix}_{$studentId}.webp";
        $image = $manager->decode($file);
        $image->scaleDown(width: 1200);
        $encoded = $image->encode(new WebpEncoder(quality: 40));

        Storage::disk('public')->put('student_documents/' . $filename, $encoded->toString());
        return 'student_documents/' . $filename;
    }

    private function purgePhysicalFiles(Student $student): void
    {
        foreach (self::PURGE_FIELDS as $field) {
            $filePath = $student->$field;
            if (!$filePath) {
                continue;
            }
            try {
                Storage::disk('public')->delete($filePath);
                $student->$field = null;
            } catch (\Exception $e) {
                Log::warning("Failed to delete file for archived student: {$field}", [
                    'student_id' => $student->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}

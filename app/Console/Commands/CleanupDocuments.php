<?php

namespace App\Console\Commands;

use App\Models\Student;
use App\Models\StudentDocument;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/**
 * Cleanup Documents Command
 * 
 * Purges uploaded documents (NIC, Medical, Application) for students
 * who have reached "License Issued" status and whose license_issued_date
 * is older than 60 days (2 months).
 * 
 * This helps optimize server storage while maintaining student records
 * and training history for DSR reports.
 * 
 * @package App\Console\Commands
 */
class CleanupDocuments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:cleanup-documents';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Purge uploaded documents for students with License Issued status older than 60 days';

    /**
     * Execute the console command.
     * 
     * @return int
     */
    public function handle(): int
    {
        $this->info('Starting document cleanup process...');

        // Find students who reached "License Issued" and whose license_issued_date is older than 60 days
        $cutoffDate = now()->subDays(60);
        
        $students = Student::where('current_step', 'license_issued')
            ->whereNotNull('license_issued_date')
            ->whereDate('license_issued_date', '<=', $cutoffDate)
            ->with('documents')
            ->get();

        $totalPurged = 0;
        $totalErrors = 0;

        foreach ($students as $student) {
            $this->line("Processing student: {$student->full_name} (ID: {$student->id})");

            foreach ($student->documents as $document) {
                // Only purge NIC, Medical, and Application documents
                if (!in_array($document->document_type, ['NIC', 'Medical', 'Application'])) {
                    continue;
                }

                // Skip if already purged (file_path is null)
                if (empty($document->file_path)) {
                    continue;
                }

                try {
                    // Delete the physical file from storage
                    $filePath = $document->file_path;
                    if (Storage::disk('public')->exists($filePath)) {
                        Storage::disk('public')->delete($filePath);
                        $this->info("  ✓ Deleted file: {$document->file_name}");
                    }

                    // Mark as purged by setting file_path to NULL
                    $document->file_path = null;
                    $document->save();

                    $totalPurged++;
                } catch (\Exception $e) {
                    $this->error("  ✗ Failed to purge document ID {$document->id}: {$e->getMessage()}");
                    $totalErrors++;
                }
            }
        }

        $this->newLine();
        $this->info("Cleanup completed!");
        $this->info("Total documents purged: {$totalPurged}");
        
        if ($totalErrors > 0) {
            $this->warn("Total errors: {$totalErrors}");
        }

        return Command::SUCCESS;
    }
}

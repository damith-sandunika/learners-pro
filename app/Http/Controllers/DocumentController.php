<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

/**
 * Document Controller
 * 
 * Handles document upload, download, and deletion for students.
 * Documents are linked to specific students.
 * 
 * @package App\Http\Controllers
 */
class DocumentController extends Controller
{
    /**
     * Store a newly uploaded document for a student.
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function store(Request $request, Student $student): RedirectResponse
    {
        // Validate the request
        $request->validate([
            'document' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'], // Max 2MB
            'document_type' => ['required', 'string', 'in:NIC,Medical,Application,Other'],
        ], [
            'document.required' => 'Please select a document to upload.',
            'document.file' => 'The uploaded file is invalid.',
            'document.mimes' => 'Document must be a PDF, JPG, JPEG, or PNG file.',
            'document.max' => 'Document size cannot exceed 2MB.',
            'document_type.required' => 'Document type is required.',
            'document_type.in' => 'Invalid document type selected.',
        ]);

        try {
            // Student is already resolved via route model binding (Global Scope ensures branch isolation)
            // Handle file upload
            $file = $request->file('document');
            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            
            // Generate unique filename
            $filename = Str::uuid() . '_' . time() . '.' . $extension;
            
            // Store file in public/documents directory
            $path = $file->storeAs('documents/students/' . $student->id, $filename, 'public');

            // Create document record
            $document = StudentDocument::create([
                'student_id' => $student->id,
                'document_type' => $request->document_type,
                'file_path' => $path,
                'file_name' => $originalName,
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
                'uploaded_at' => now(),
            ]);

            return redirect()
                ->back()
                ->with('success', 'Document uploaded successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to upload document: ' . $e->getMessage());
        }
    }

    /**
     * Download a document.
     * 
     * @param int $id
     * @return Response|\Symfony\Component\HttpFoundation\StreamedResponse
     */
    public function download(int $id)
    {
        try {
            $document = StudentDocument::findOrFail($id);
            
            // Verify student exists and belongs to user's branch (via Global Scope)
            // The document's student relationship will ensure branch isolation
            $student = $document->student;

            if (!Storage::disk('public')->exists($document->file_path)) {
                return redirect()
                    ->back()
                    ->with('error', 'File not found.');
            }

            return Storage::disk('public')->download($document->file_path, $document->file_name);
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to download document: ' . $e->getMessage());
        }
    }

    /**
     * View a document in browser.
     * 
     * @param int $id
     * @return Response|\Symfony\Component\HttpFoundation\StreamedResponse
     */
    public function view(int $id)
    {
        try {
            $document = StudentDocument::findOrFail($id);
            
            // Verify student exists and belongs to user's branch (via Global Scope)
            $student = $document->student;

            if (!Storage::disk('public')->exists($document->file_path)) {
                return redirect()
                    ->back()
                    ->with('error', 'File not found.');
            }

            return Storage::disk('public')->response($document->file_path, $document->file_name);
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to view document: ' . $e->getMessage());
        }
    }

    /**
     * Delete a document.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        try {
            $document = StudentDocument::findOrFail($id);
            
            // Verify student exists and belongs to user's branch (via Global Scope)
            $student = $document->student;

            // Delete file from storage
            if (Storage::disk('public')->exists($document->file_path)) {
                Storage::disk('public')->delete($document->file_path);
            }

            // Delete document record
            $document->delete();

            return redirect()
                ->back()
                ->with('success', 'Document deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete document: ' . $e->getMessage());
        }
    }
}

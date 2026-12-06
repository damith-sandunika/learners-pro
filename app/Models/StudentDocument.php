<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

/**
 * Student Document Model
 * 
 * Represents a document uploaded for a student.
 * Documents are linked to students and managed through the Student relationship.
 * 
 * @package App\Models
 */
class StudentDocument extends Model
{
    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'student_id',
        'document_type',
        'file_path',
        'file_name',
        'file_size',
        'mime_type',
        'uploaded_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'uploaded_at' => 'datetime',
            'file_size' => 'integer',
        ];
    }

    /**
     * Get the student that owns this document.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the full URL to the document.
     * 
     * @return string|null
     */
    public function getUrlAttribute(): ?string
    {
        if (!$this->file_path) {
            return null;
        }

        return Storage::url($this->file_path);
    }

    /**
     * Get the file extension.
     * 
     * @return string
     */
    public function getExtensionAttribute(): string
    {
        return pathinfo($this->file_name, PATHINFO_EXTENSION);
    }

    /**
     * Boot the model.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        static::addGlobalScope(new BranchScope);

        // Delete file from storage when document is deleted
        static::deleting(function ($document) {
            if ($document->isForceDeleting() && $document->file_path) {
                Storage::delete($document->file_path);
            }
        });
    }
}

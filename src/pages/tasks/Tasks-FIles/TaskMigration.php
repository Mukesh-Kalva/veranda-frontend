<?php

/**
 * Laravel Migration for Tasks Table
 * Run: php artisan make:migration create_tasks_table
 * Then replace the content with this code
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('start_date');
            $table->date('due_date');
            $table->enum('priority', ['Low', 'Medium', 'High', 'Urgent'])->default('Medium');
            $table->enum('status', ['Open Tasks', 'Active Tasks', 'Archive Tasks', 'Completed Tasks'])->default('Open Tasks');
            $table->integer('progress')->default(0);
            $table->string('project')->nullable();
            $table->json('assignees')->nullable();
            $table->json('tags')->nullable();
            $table->json('custom_fields')->nullable();
            $table->json('dependencies')->nullable();
            $table->json('subtasks')->nullable();
            $table->json('comments')->nullable();
            $table->timestamps();
            
            // Indexes for better performance
            $table->index(['priority', 'status']);
            $table->index(['start_date', 'due_date']);
            $table->index('project');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
?>

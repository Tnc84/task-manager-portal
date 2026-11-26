import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './project-form.component.html',
  styleUrls: ['./project-form.component.css']
})
export class ProjectFormComponent implements OnInit {
  projectForm: FormGroup;
  isEditMode = false;
  projectId: number | null = null;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.projectForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      key: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(10)]],
      description: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.projectId = Number(id);
      this.projectService.getProjectById(this.projectId).subscribe({
        next: (project) => this.projectForm.patchValue(project),
        error: () => {
          alert('Failed to load project');
          this.router.navigate(['/projects']);
        }
      });
    }
  }

  get f() {
    return this.projectForm.controls;
  }

  onSubmit(): void {
    if (this.projectForm.invalid || this.isSubmitting) {
      Object.keys(this.projectForm.controls).forEach((key) =>
        this.projectForm.get(key)?.markAsTouched()
      );
      return;
    }

    this.isSubmitting = true;
    const value = {
      ...this.projectForm.value,
      key: String(this.projectForm.value.key).toUpperCase()
    };

    const request$ =
      this.isEditMode && this.projectId
        ? this.projectService.updateProject(this.projectId, value)
        : this.projectService.createProject(value);

    request$.subscribe({
      next: () => this.router.navigate(['/projects']),
      error: (error) => {
        alert('Failed to save project: ' + (error.error?.detail || error.message || 'Unknown error'));
        this.isSubmitting = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }
}

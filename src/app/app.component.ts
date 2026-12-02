import { Component } from '@angular/core';
import { ResumeLatexStudioComponent } from './components/resume-latex-studio/resume-latex-studio.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ResumeLatexStudioComponent],
  template: '<app-resume-latex-studio />',
})
export class AppComponent {}

import { Component } from '@angular/core';
import { ResumeLatexStudioComponent } from './components/resume-latex-studio/resume-latex-studio.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ResumeLatexStudioComponent],
  template: `
    <div class="app-shell">
      <main class="app-content">
        <app-resume-latex-studio />
      </main>
      <footer class="site-footer">
        <div class="footer-inner">
          <a
            class="footer-brand"
            href="https://www.linkedin.com/in/madhurpatilofficial/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Madhur Patil on LinkedIn"
          >
            <span class="brand-initials" aria-hidden="true">MP</span>
            <span>Madhur Patil</span>
          </a>
          <span class="footer-message">Designed &amp; built with care.</span>
          <span class="footer-copyright">© 2026 Madhur Patil</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-shell {
      display: flex;
      min-height: 100vh;
      flex-direction: column;
    }

    .app-content {
      flex: 1 0 auto;
      padding: 18px 18px 0;
    }

    .site-footer {
      flex-shrink: 0;
      background: #101614;
      color: #c4cfca;
    }

    .footer-inner {
      display: grid;
      width: min(1320px, calc(100% - 48px));
      min-height: 90px;
      grid-template-columns: 1fr 1fr 1fr;
      align-items: center;
      margin: 0 auto;
      gap: 16px;
      border-top: 1px solid rgb(232 241 233 / 15%);
      font-size: 0.875rem;
    }

    .footer-brand {
      display: inline-flex;
      align-items: center;
      justify-self: start;
      gap: 11px;
      color: #eff1e9;
      text-decoration: none;
    }

    .footer-brand:hover,
    .footer-brand:focus-visible {
      color: #b7dfc0;
    }

    .brand-initials {
      display: grid;
      width: 36px;
      height: 36px;
      place-items: center;
      border: 1px solid rgb(232 241 233 / 25%);
      border-radius: 50%;
      color: #b7dfc0;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: -0.04em;
    }

    .footer-message {
      justify-self: center;
    }

    .footer-copyright {
      justify-self: end;
    }

    @media (max-width: 600px) {
      .app-content {
        padding: 12px 12px 0;
      }

      .footer-inner {
        width: calc(100% - 32px);
        min-height: 100px;
        grid-template-columns: 1fr auto;
        padding-block: 14px;
        gap: 12px;
      }

      .footer-message {
        grid-column: 1 / -1;
        grid-row: 2;
        justify-self: center;
      }

      .footer-copyright {
        grid-column: 2;
        grid-row: 1;
        font-size: 0.75rem;
      }

      .brand-initials {
        width: 32px;
        height: 32px;
      }
    }
  `],
})
export class AppComponent {}

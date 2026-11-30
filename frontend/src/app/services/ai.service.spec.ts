import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AiService } from './ai.service.js';
import { firstValueFrom } from 'rxjs';

describe('AiService', () => {
  let service: AiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should post triage request and return suggested category and priority', async () => {
    const promise = firstValueFrom(service.triageTicket('Gateway timeout 504', 'Redis cluster connection lost'));

    const req = httpMock.expectOne('http://localhost:3000/api/ai/triage');
    expect(req.request.method).toBe('POST');
    req.flush({
      success: true,
      data: {
        category: 'Technical Issue',
        priority: 'Critical',
        assignedUserId: 'usr_1',
        confidence: 0.95,
        reasoning: 'Critical infrastructure failure',
        suggestedDueDateDays: 1
      }
    });

    const res = await promise;
    expect(res.success).toBe(true);
    expect(res.data.category).toBe('Technical Issue');
    expect(res.data.priority).toBe('Critical');
  });

  it('should request diagnostic steps and return executive summary', async () => {
    const promise = firstValueFrom(
      service.summarizeAndDiagnose({
        title: 'PostgreSQL connection exhaustion',
        description: 'Analytics jobs overloading primary',
        category: 'Technical Issue',
        priority: 'High'
      })
    );

    const req = httpMock.expectOne('http://localhost:3000/api/ai/summarize-solution');
    expect(req.request.method).toBe('POST');
    req.flush({
      success: true,
      data: {
        executiveSummary: 'Database connection exhaustion diagnosed.',
        diagnosticSteps: ['Check replica lag', 'Inspect unindexed queries', 'Adjust pool limits'],
        generatedAt: '2026-11-30T10:00:00Z'
      }
    });

    const res = await promise;
    expect(res.success).toBe(true);
    expect(res.data.executiveSummary).toContain('exhaustion');
    expect(res.data.diagnosticSteps.length).toBe(3);
  });
});

import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should pass through successful responses unchanged', () => {
    http.get('/api/tasks').subscribe((res) => {
      expect(res).toEqual([]);
    });

    httpMock.expectOne('/api/tasks').flush([]);
  });

  it('should re-throw the error after logging it', () => {
    let caught: unknown;

    http.get('/api/tasks').subscribe({
      next: () => fail('expected an error'),
      error: (err) => (caught = err)
    });

    httpMock.expectOne('/api/tasks').flush('boom', { status: 500, statusText: 'Server Error' });

    expect(caught).toBeTruthy();
  });
});

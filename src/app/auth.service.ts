import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError,  map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private isLoggedIn = false;

  constructor(private http: HttpClient, private router: Router) {}

  register(username: string, password: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(`${this.apiUrl}/register`, { username, password }, { headers }).pipe(
      catchError(err => {
        console.error('Register error:', err);
        return throwError(() => new Error('Registration failed'));
      })
    );
  }

  login(username: string, password: string): Observable<any> {
  const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  return this.http.post(`${this.apiUrl}/login`, { username, password }, { 
    headers,
    withCredentials: true
  }).pipe(
    tap(response => {
      console.log('Login successful, response:', response);
      this.isLoggedIn = true;
    }),
    catchError(err => {
      console.error('Login error:', err);
      return throwError(() => new Error('Login failed'));
    })
  );
}


  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.isLoggedIn = false;
      }),
      catchError(err => {
        console.error('Logout error:', err);
        return throwError(() => new Error('Logout failed'));
      })
    );
  }
  checkSession(): Observable<boolean> {
    return this.http.get(`${this.apiUrl}/check`, { withCredentials: true }).pipe(
      tap(() => this.isLoggedIn = true),
      map(() => true),
      catchError(() => {
        this.isLoggedIn = false;
        return of(false);
      })
    );
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn;
  }
}
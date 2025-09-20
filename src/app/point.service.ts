import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

interface Point {
  id: number;
  x: number;
  y: number;
  r: number;
  hit: boolean;
  time: string;
}

@Injectable({
  providedIn: 'root'
})
export class PointService {
  private apiUrl = 'http://localhost:8080/api/points';
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  addPoint(x: number, y: number, r: number): Observable<Point> {
	  
	  return this.http.post<Point>(`${this.apiUrl}`, { x, y, r }, { 
		withCredentials: true 
	  }).pipe(
		catchError(err => {
		  console.error('Add point error:', err);
		  return throwError(() => new Error('Check some point failed'));
		})
	  );
	}

	getPoints(): Observable<Point[]> {
	  return this.http.get<Point[]>(this.apiUrl, { withCredentials: true });
	}

	clearPoints(): Observable<void> {
	  return this.http.delete<void>(this.apiUrl, { withCredentials: true });
	}

}
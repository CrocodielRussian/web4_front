import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common';
import { PointService } from '../point.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [FormsModule, CommonModule], 
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent implements OnInit {
  xValues = [-5, -4, -3, -2, -1, 0, 1, 2, 3];
  rValues = [-5, -4, -3, -2, -1, 0, 1, 2, 3];
  selectedX: { [key: number]: boolean } = {};
  selectedR: { [key: number]: boolean } = {};
  x: number | null = null;
  y: string = '';
  r: number | null = null;
  points: any[] = [];
  private clickSubject = new Subject<MouseEvent>();

  constructor(private pointService: PointService, private authService: AuthService, private router: Router) {
    this.clickSubject.pipe(debounceTime(300)).subscribe(event => this.onGraphClick(event));
  }

  ngOnInit() {
    this.loadPoints();
  }

  loadPoints() {
    this.pointService.getPoints().subscribe(points => this.points = points);
  }

  updateX() {
    const selected = Object.keys(this.selectedX).filter(key => this.selectedX[+key]).map(Number);
    this.x = selected.length === 1 ? selected[0] : null;
  }

  updateR() {
    const selected = Object.keys(this.selectedR).filter(key => this.selectedR[+key]).map(Number);
    this.r = selected.length === 1 ? selected[0] : null;
    this.loadPoints();
  }

  onSubmit() {
    if (this.x !== null && this.y && this.r !== null) {
      const yNum = parseFloat(this.y);
      this.pointService.addPoint(this.x, yNum, this.r).subscribe({
        next: point => this.points.push(point),
        error: (err) => console.error(`Ошибка ввода: `,  err)
      });
    }
  }

  onGraphClick(event: MouseEvent) {
    if (this.r === null || this.r <= 0) {
      alert('Выберите положительный радиус R!');
      return;
    }
    const svg = event.currentTarget as SVGSVGElement;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const cursor = point.matrixTransform(svg.getScreenCTM()!.inverse());
    const x = (cursor.x - 150) * (this.r / 100);
    const y = (150 - cursor.y) * (this.r / 100);
    this.pointService.addPoint(x, y, this.r).subscribe({
      next: point => this.points.push(point),
      error: () => alert('Ошибка ввода')
    });
  }

  getAreaPath(): string {
    if (!this.r) return '';
    const rScaled = (this.r / 2) * 100;
    const rFull = this.r * 100;
    return `
		M 150 150
		L 150 ${150 - rScaled}
		L ${150 - rScaled} 150
		Z
		M 150 150
		L 150 ${150 + rScaled/2}
		L ${150 - rScaled} ${150 + rScaled/2}
		L ${150 - rScaled} 150
		Z
		M 150 150
		L ${150 + rScaled} 150
		A ${rScaled} ${rScaled} 0 0 1 150 ${150 + rScaled}
		Z
    `;
  }

  clearPoints() {
    this.pointService.clearPoints().subscribe(() => this.points = []);
  }

  logout() {
    this.authService.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
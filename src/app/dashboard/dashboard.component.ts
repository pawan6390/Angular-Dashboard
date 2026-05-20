import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule }  from '@angular/common';
import { FormsModule }   from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { UserService }   from '../services/user.service';
import { User, UserRole } from '../models/user.model';
import { UserFormComponent } from '../user-form/user-form.component';
import type { Chart } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, UserFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('rolesChart') chartRef!: ElementRef<HTMLCanvasElement>;

  
  users:         User[]                     = [];
  filteredUsers: User[]                     = [];
  pagedUsers:    User[]                     = [];
  roleCounts:    Record<UserRole, number>   = { Admin: 0, Editor: 0, Viewer: 0 };
  legendItems:   { role: string; color: string; count: number; pct: number }[] = [];

  searchQuery = '';
  roleFilter  = '';
  currentPage = 1;
  pageSize    = 6;
  totalPages  = 1;
  totalPagesArray: number[] = [];

  showModal    = false;
  chartLoading = true;
  toasts:      { msg: string; type: string }[] = [];

  private chart: Chart | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef,
  ) {}

  
  ngOnInit(): void {
    
    this.userService.users$
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
        this.applyFilters();
        this.updateStats(users);
        this.cdr.markForCheck();
      });

    
    this.lazyLoadChart();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.chart?.destroy();
  }

  
  private async lazyLoadChart(): Promise<void> {
    try {
      const { Chart, ArcElement, Tooltip, Legend, DoughnutController } =
        await import('chart.js');
      Chart.register(ArcElement, Tooltip, Legend, DoughnutController);

      
      this.chartLoading = false;
      this.cdr.markForCheck();

      
      setTimeout(() => this.initChart(), 50);
    } catch (error) {
      console.error('Chart.js failed to load', error);
    }
  }

  private initChart(): void {
    if (!this.chartRef?.nativeElement) return;
    const { Chart } = (window as any).__chartjs_loaded || {};

    
    import('chart.js').then(({ Chart }) => {
      this.chart = new Chart(this.chartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Admin', 'Editor', 'Viewer'],
          datasets: [{
            data: [this.roleCounts.Admin, this.roleCounts.Editor, this.roleCounts.Viewer],
            backgroundColor: ['rgba(59,130,246,0.85)', 'rgba(16,185,129,0.85)', 'rgba(245,158,11,0.85)'],
            borderColor:     ['#3b82f6', '#10b981', '#f59e0b'],
            borderWidth: 1.5,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#212428',
              borderColor: 'rgba(255,255,255,0.15)',
              borderWidth: 1,
              titleColor: '#f0f2f5',
              bodyColor:  '#9ba3af',
              padding: 10,
            },
          },
          animation: { duration: 600, easing: 'easeInOutQuart' },
        },
      });
      this.cdr.markForCheck();
    });
  }

  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.datasets[0].data = [
      this.roleCounts.Admin,
      this.roleCounts.Editor,
      this.roleCounts.Viewer,
    ];
    this.chart.update();
  }

  
  private updateStats(users: User[]): void {
    this.roleCounts = {
      Admin:  users.filter(user => user.role === 'Admin').length,
      Editor: users.filter(user => user.role === 'Editor').length,
      Viewer: users.filter(user => user.role === 'Viewer').length,
    };

    const totalUsers = Math.max(users.length, 1);
    this.legendItems = [
      { role: 'Admin',  color: 'rgba(59,130,246,0.85)',  count: this.roleCounts.Admin,  pct: Math.round(this.roleCounts.Admin  / totalUsers * 100) },
      { role: 'Editor', color: 'rgba(16,185,129,0.85)',  count: this.roleCounts.Editor, pct: Math.round(this.roleCounts.Editor / totalUsers * 100) },
      { role: 'Viewer', color: 'rgba(245,158,11,0.85)',  count: this.roleCounts.Viewer, pct: Math.round(this.roleCounts.Viewer / totalUsers * 100) },
    ];

    this.updateChart();
  }

  
  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  private applyFilters(): void {
    const searchTerm = this.searchQuery.toLowerCase();

    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !searchTerm ||
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm);

      const matchesRole = !this.roleFilter || user.role === this.roleFilter;

      return matchesSearch && matchesRole;
    });

    this.totalPages      = Math.max(1, Math.ceil(this.filteredUsers.length / this.pageSize));
    this.totalPagesArray = Array.from({ length: this.totalPages }, (_, index) => index + 1);

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    this.pagedUsers = this.filteredUsers.slice(startIndex, startIndex + this.pageSize);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.currentPage = p;
    this.applyFilters();
  }

  
  openModal(): void {
    this.showModal = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal = false;
    this.cdr.markForCheck();
  }

  
  handleUserAdded(user: Omit<User, 'id' | 'added'>): void {
    this.userService.addUser(user);
    this.closeModal();
    this.showToast(`${user.name} added as ${user.role}`);
  }

  
  trackById(_: number, user: User): number {
    return user.id;
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map(word => word[0])
      .join('')
      .toUpperCase();
  }

  exportCsv(): void {
    const rows = [
      ['Name', 'Email', 'Role', 'Added'],
      ...this.users.map(u => [u.name, u.email, u.role, u.added]),
    ];
    const csv  = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = 'users.csv';
    a.click();
    this.showToast('CSV exported successfully');
  }

  private showToast(msg: string, type = 'success'): void {
    const t = { msg, type };
    this.toasts.push(t);
    this.cdr.markForCheck();
    setTimeout(() => {
      this.toasts = this.toasts.filter(x => x !== t);
      this.cdr.markForCheck();
    }, 3500);
  }

  getPageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredUsers.length);
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',  // Changed from 'template' to 'templateUrl'
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  
  user = this.userService.getUser();

  ngOnInit() {
    if (!this.user) {
      this.userService.getCurrentUser().subscribe({
        next: user => this.user = user
      });
    }
  }

  logout() {
    this.authService.logout();
  }
}
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface NavItem { label: string; icon: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  // @Input — receives open/closed state from parent (app.component)
  @Input() isOpen = true;

  navItems: NavItem[] = [
    { label: 'Dashboard',      icon: '&#128202;', route: '/'              },
    { label: 'Consent Manager',icon: '&#127823;', route: '/consent'       },
    { label: 'AI Governance',  icon: '&#129302;', route: '/ai-governance' },
    { label: 'DSR Workflow',   icon: '&#128101;', route: '/dsr'           },
  ];
}

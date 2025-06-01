import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

export interface Website {
  id: string;
  name: string;
  url?: string;
  data?: string;
}

export interface DashboardNavItem {
  name: string;
  icon: LucideIcon;
  content: ReactNode;
  pathSuffix: string;
}

export interface ReportDetail {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterEmail: string;
  reason: string;
  customComment?: string;
  timestamp: string;
  reportType: 'spam' | 'harassment' | 'off-topic' | 'inappropriate' | 'other';
}

export interface Comment {
  id: string;
  author: string;
  username: string;
  text: string;
  timestamp: string;
  status: 'approved' | 'pending' | 'rejected';
  source: 'regular' | 'auto-flagged' | 'reported';
  flagReason?: string;
  reportCount?: number;
  reports?: ReportDetail[];
}

export interface ModerationHistoryEntry {
  id: string;
  type: 'warning' | 'ban' | 'note';
  reason: string;
  date: string;
  moderator: string;
}
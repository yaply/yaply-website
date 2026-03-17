import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

export interface Website {
  id: string;
  name: string;
  url?: string;
}

export interface DashboardNavItem {
  name: string;
  icon: LucideIcon;
  content: ReactNode;
  pathSuffix: string;
}

export interface ReportDetail {
  report_id: string;
  report_reason: string;
  details: string;
  created_at: string;
  resolved_at: string;
  deleted_at: string;
  resolved: boolean;
  resolved_action_taken: string;
  user_id: string;
  comment_id: string;
  comment_section_id: string;
  website_id: string;
  reported_by_id: string;
  reported_by: {
    user_name: string;
    user_display_name: string;
    user_id: string;
  }
}

export interface AutoFlagDetail {
  auto_flag_id: string;
  comment_id: string;
  comment_section_id: string;
  user_id: string;
  auto_flag_reason: string;
  details: string;
  created_at: string;
  resolved_at: string;
  resolved: boolean;
  deleted_at: string;
  resolved_action_taken: string;
  bad_words: {
    bad_word: string,
    start_position: string,
    end_position: string,
  }[],
}

export interface Comment {
  id: string;
  comment_section_id: string;
  parent_comment_id: string;
  nested_level_2_comment_id: string;
  upvotes: number;
  downvotes: number;
  nested_level: number;
  relevance: number;
  commented_time: string;
  commenter_id: string;
  commenter: {
    user_pfp?: string | null;
    user_name: string;
    user_display_name: string;
    user_id: string;
  };
  replying_to_id: string;
  attachment: string;
  content: string;
  attachment_is_spoiler: string;
  is_edited: string;
  is_deleted: string;
  reports: ReportDetail[];
  auto_flags: AutoFlagDetail[];
  status?: string | null;
  source?: string;
  replying_to?: {
    user_name: string;
    user_id: string;
    user_display_name: string;
  }
}

export interface ModHistory {
  id: string;
  type: string;
  issued_by_id?: string;
  is_automatic: boolean;
  reason?: string;
  created_at: string;
  issued_by?: {
    user_id: string;
    user_name: string;
    user_display_name: string;
  }
}

export interface ModerationHistoryEntry {
  id: string;
  type: 'warning' | 'ban' | 'note';
  reason: string;
  date: string;
  moderator: string;
}

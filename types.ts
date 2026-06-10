/**
 * Core Data Models for Sales Playbook
 */

export interface Competency {
  id: string;
  category: "Common" | "Basic" | "Curator" | string;
  competency_name: string;
  description: string;
  episode_count: number;
}

export interface Mentor {
  mentor_id: string;
  name: string;
  title: string;
  department: string;
  career_years: string;
  customer_type: string;
  profile_image: string;
  philosophy: string;
  motto: string;
}

export interface Episode {
  episode_id: string;
  competency_id: string;
  mentor_id: string;
  title: string;
  summary: string;
  situation: string;
  sales_tip: string;
  star_situation: string;
  star_task: string;
  star_action: string;
  star_result: string;
  key_points: string; // Comma-separated or bullet values
  tags: string; // Comma-separated or hashtag values
}

export interface ChatMessage {
  id: string;
  sender: "user" | "customer";
  text: string;
  timestamp: string;
}

export interface RoleplaySession {
  episode_id: string;
  messages: ChatMessage[];
  score?: number;
  feedback?: MentorFeedback;
}

export interface MentorFeedback {
  strengths: string[];
  improvementAreas: string[];
  recommendedResponse: string;
  coachingComments: string;
  score: number;
}

export interface AppData {
  competencies: Competency[];
  mentors: Mentor[];
  episodes: Episode[];
  isCustomSheet: boolean;
  spreadsheetId?: string;
  lastSyncedAt?: string;
}

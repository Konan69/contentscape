export type MediaType = 'video' | 'photo';

export interface MediaFile {
  id: string;
  path: string;
  filename: string;
  mediaType: MediaType;
  sizeBytes: number;
  capturedAt: string | null;
  fileCreated: string;
  fileModified: string;
  organized: boolean;
  thumbnailPath: string | null;
}

export interface DayContent {
  day: number;
  fileCount: number;
  files: MediaFile[];
}

export interface MonthContent {
  month: number;
  monthName: string;
  days: DayContent[];
}

export interface YearContent {
  year: number;
  months: MonthContent[];
}

export interface OrganizedContent {
  years: YearContent[];
}

export interface OrganizeResult {
  totalFiles: number;
  organizedCount: number;
  failedCount: number;
  errors: string[];
}

export interface OrganizeProgress {
  current: number;
  total: number;
  currentFile: string;
  status: 'organizing' | 'complete';
}

export interface AppSettings {
  sourceFolder: string | null;
  organizedFolder: string | null;
  supportedVideoExtensions: string[];
  supportedPhotoExtensions: string[];
}

export type ViewMode = 'grid' | 'list';

export type Tab = 'inbox' | 'organized';

export interface DateSelection {
  year: number;
  month: number;
  day: number;
}

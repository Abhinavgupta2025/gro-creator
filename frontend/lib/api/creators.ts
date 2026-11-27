import { http } from "./client";

export interface CreatorSummary {
  id: string;
  slug: string;
  fullName: string;
  displayName: string;
  profilePhoto?: string | null;
  city: string;
  district: string;
  state: string;
  primaryCategory: string;
  secondaryNiches: string[];
  bio?: string | null;
  experienceLevel?: string | null;
  socialLinks?: any;
  isVerified: boolean;
  viewCount: number;
}

export interface CreatorDetail extends CreatorSummary {
  applicationReference: string;
  country: string;
  preferredLanguage: string;
  about?: string | null;
  topicsOfExpertise: string[];
  contentLanguages: string[];
  contentFormats: string[];
  audienceLocation?: string | null;
  portfolioItems?: any;
  collaborationPreferences?: any;
  registrationState: string;
  shareCount: number;
  createdAt: string;
}

export interface CreatorListResponse {
  creators: CreatorSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const creators = {
  list(params?: {
    query?: string;
    category?: string;
    city?: string;
    district?: string;
    language?: string;
    page?: number;
    limit?: number;
  }): Promise<CreatorListResponse> {
    const q = new URLSearchParams();
    if (params?.query) q.set("query", params.query);
    if (params?.category) q.set("category", params.category);
    if (params?.city) q.set("city", params.city);
    if (params?.district) q.set("district", params.district);
    if (params?.language) q.set("language", params.language);
    if (params?.page) q.set("page", params.page.toString());
    if (params?.limit) q.set("limit", params.limit.toString());
    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return http.get<CreatorListResponse>(`/api/creators${queryStr}`);
  },

  getFeatured(): Promise<CreatorSummary[]> {
    return http.get<CreatorSummary[]>("/api/creators/featured");
  },

  getBySlug(slug: string): Promise<CreatorDetail> {
    return http.get<CreatorDetail>(`/api/creators/${slug}`);
  },

  share(slug: string): Promise<{ shareCount: number }> {
    return http.post<{ shareCount: number }>(`/api/creators/${slug}/share`);
  },

  getMyProfile(): Promise<(CreatorDetail & { completionPercentage: number }) | null> {
    return http.get<(CreatorDetail & { completionPercentage: number }) | null>("/api/creators/profile/me");
  },

  saveDraft(data: any): Promise<CreatorDetail & { completionPercentage: number }> {
    return http.post<CreatorDetail & { completionPercentage: number }>("/api/creators/profile/me", data);
  },

  submitApplication(data: any): Promise<CreatorDetail & { completionPercentage: number }> {
    return http.post<CreatorDetail & { completionPercentage: number }>("/api/creators/profile/submit", data);
  },
};

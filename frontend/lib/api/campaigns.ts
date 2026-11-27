import { http } from "./client";

export interface CampaignItem {
  id: string;
  brandId: string;
  title: string;
  category: string;
  location: string;
  objective: string;
  requiredCategory: string;
  requiredPlatform: string;
  compensationType: string;
  budgetRange?: string | null;
  deliverables: string;
  deadline: string;
  status: string;
  createdAt: string;
  brand: {
    id: string;
    businessName: string;
    businessLogo?: string | null;
    industry: string;
    location: string;
    isVerified: boolean;
  };
}

export const campaigns = {
  list(params?: { category?: string; query?: string }): Promise<CampaignItem[]> {
    const q = new URLSearchParams();
    if (params?.category) q.set("category", params.category);
    if (params?.query) q.set("query", params.query);
    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return http.get<CampaignItem[]>(`/api/campaigns${queryStr}`);
  },

  getById(id: string): Promise<CampaignItem> {
    return http.get<CampaignItem>(`/api/campaigns/${id}`);
  },

  create(data: any): Promise<CampaignItem> {
    return http.post<CampaignItem>("/api/campaigns", data);
  },

  apply(id: string, pitchMessage?: string): Promise<any> {
    return http.post(`/api/campaigns/${id}/apply`, { pitchMessage });
  },

  getMyApplications(): Promise<any[]> {
    return http.get<any[]>("/api/campaigns/me/applications");
  },
};

import { http } from "./client";

export const brands = {
  submitEnquiry(data: {
    businessName: string;
    contactPerson: string;
    email: string;
    phone?: string;
    industry: string;
    budgetRange?: string;
    message: string;
  }): Promise<{ id: string; message: string }> {
    return http.post<{ id: string; message: string }>("/api/brands/enquiry", data);
  },

  getMyProfile(): Promise<any> {
    return http.get("/api/brands/profile/me");
  },

  updateProfile(data: any): Promise<any> {
    return http.post("/api/brands/profile/me", data);
  },
};

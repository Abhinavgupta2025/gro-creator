import { http } from "./client";

export interface AdminMetrics {
  totalUsers: number;
  totalCreators: number;
  approvedCreators: number;
  pendingApprovals: number;
  queueDepth: number;
  admittedCount: number;
  activeCampaigns: number;
  brandEnquiries: number;
  waitingRoom: {
    isEnabled: boolean;
    isPaused: boolean;
    isEmergencyShutdown: boolean;
    maxConcurrentSessions: number;
    queueBatchSize: number;
  };
  systemHealth: {
    database: string;
    databaseLatencyMs: string;
    systemStatus: string;
    lastCheck: string;
  };
}

export const admin = {
  getMetrics(): Promise<AdminMetrics> {
    return http.get<AdminMetrics>("/api/admin/metrics");
  },

  listApplications(params?: {
    status?: string;
    category?: string;
    query?: string;
    page?: number;
    limit?: number;
  }): Promise<{ applications: any[]; total: number; page: number; limit: number; totalPages: number }> {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.category) q.set("category", params.category);
    if (params?.query) q.set("query", params.query);
    if (params?.page) q.set("page", params.page.toString());
    if (params?.limit) q.set("limit", params.limit.toString());
    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return http.get(`/api/admin/applications${queryStr}`);
  },

  reviewApplication(
    id: string,
    data: {
      action: "APPROVE" | "REJECT" | "REQUEST_INFO" | "SUSPEND" | "RESTORE";
      notes?: string;
      rejectionReason?: string;
    }
  ): Promise<any> {
    return http.post(`/api/admin/applications/${id}/review`, data);
  },

  waitingRoomAction(action: {
    type: "PAUSE" | "RESUME" | "RELEASE_BATCH" | "SHUTDOWN" | "UPDATE_SETTINGS";
    batchSize?: number;
    settings?: any;
  }): Promise<any> {
    return http.post("/api/admin/waiting-room/action", action);
  },

  getEnquiries(): Promise<any[]> {
    return http.get("/api/admin/enquiries");
  },
};

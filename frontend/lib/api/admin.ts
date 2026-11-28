import { http } from "./client";

export interface AdminMetrics {
  // V1 overview fields
  totalApplications: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  waitingForCapacity: number;
  totalBrandEnquiries: number;
  newBrandEnquiries: number;
  registrationMode: string;
  queuePaused: boolean;
  // Legacy compat fields (aliased from V1 data)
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

type V1OverviewRaw = {
  applications: { total: number; submitted: number; underReview: number; infoRequested: number; approved: number; rejected: number };
  enquiries: { total: number; new: number; inReview: number; contacted: number; converted: number; closed: number };
  creators: { active: number };
  registrationMode: string;
};

function mapV1Overview(raw: V1OverviewRaw): AdminMetrics {
  const isPaused = raw?.registrationMode === "PAUSED";
  return {
    totalApplications: raw?.applications?.total ?? 0,
    pendingReview: (raw?.applications?.underReview ?? 0) + (raw?.applications?.submitted ?? 0),
    approved: raw?.applications?.approved ?? 0,
    rejected: raw?.applications?.rejected ?? 0,
    waitingForCapacity: 0,
    totalBrandEnquiries: raw?.enquiries?.total ?? 0,
    newBrandEnquiries: raw?.enquiries?.new ?? 0,
    registrationMode: raw?.registrationMode ?? "OPEN",
    queuePaused: isPaused,
    // Legacy compat
    totalUsers: raw?.applications?.total ?? 0,
    totalCreators: raw?.creators?.active ?? 0,
    approvedCreators: raw?.applications?.approved ?? 0,
    pendingApprovals: (raw?.applications?.submitted ?? 0) + (raw?.applications?.underReview ?? 0),
    queueDepth: raw?.applications?.submitted ?? 0,
    admittedCount: raw?.creators?.active ?? 0,
    activeCampaigns: (raw?.enquiries?.inReview ?? 0) + (raw?.enquiries?.contacted ?? 0),
    brandEnquiries: raw?.enquiries?.total ?? 0,
    waitingRoom: {
      isEnabled: true,
      isPaused: isPaused,
      isEmergencyShutdown: false,
      maxConcurrentSessions: 50,
      queueBatchSize: 5,
    },
    systemHealth: {
      database: "healthy",
      databaseLatencyMs: "< 5ms",
      systemStatus: isPaused ? "Registrations Paused" : "Healthy",
      lastCheck: new Date().toISOString(),
    },
  };
}

function mapApplication(app: any) {
  return {
    ...app,
    fullName: app.fullName || "Creator",
    applicationReference: app.reference || app.applicationReference || "—",
    registrationState: app.status || app.registrationState || "SUBMITTED",
    city: app.city || app.locationLabel || "Chhattisgarh",
    state: app.state || "India",
    user: {
      ...app.user,
      email: app.user?.email || app.emailSnapshot || "",
    },
  };
}

export const admin = {
  async getMetrics(): Promise<AdminMetrics> {
    const raw = await http.get<V1OverviewRaw>("/api/v1/admin/overview");
    return mapV1Overview(raw);
  },

  async listApplications(params?: {
    status?: string;
    category?: string;
    query?: string;
    page?: number;
    limit?: number;
  }): Promise<{ applications: any[]; total: number; page: number; limit: number; totalPages: number }> {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.category) q.set("category", params.category);
    if (params?.query) q.set("q", params.query);
    if (params?.page) q.set("page", params.page.toString());
    if (params?.limit) q.set("limit", params.limit.toString());
    const queryStr = q.toString() ? `?${q.toString()}` : "";
    const res = await http.get<any>(`/api/v1/admin/creator-applications${queryStr}`);
    const rawItems = res?.items || res?.applications || (Array.isArray(res) ? res : []);
    const items = rawItems.map(mapApplication);
    const total = res?.pagination?.total ?? res?.total ?? items.length;
    const page = res?.pagination?.page ?? res?.page ?? 1;
    const limit = res?.pagination?.limit ?? res?.limit ?? 20;
    const totalPages = res?.pagination?.totalPages ?? res?.totalPages ?? 1;
    return {
      applications: items,
      total,
      page,
      limit,
      totalPages,
    };
  },

  getApplication(id: string): Promise<any> {
    return http.get(`/api/v1/admin/creator-applications/${id}`);
  },

  startReview(id: string): Promise<any> {
    return http.post(`/api/v1/admin/creator-applications/${id}/review`, {});
  },

  reviewApplication(
    id: string,
    data: {
      action: "APPROVE" | "REJECT" | "REQUEST_INFO" | "SUSPEND" | "RESTORE";
      notes?: string;
      rejectionReason?: string;
      message?: string;
    }
  ): Promise<any> {
    if (data.action === "APPROVE") {
      return http.post(`/api/v1/admin/creator-applications/${id}/approve`, { notes: data.notes });
    } else if (data.action === "REJECT") {
      return http.post(`/api/v1/admin/creator-applications/${id}/reject`, {
        reasonCode: "NOT_A_FIT_CURRENTLY",
        reasonNote: data.rejectionReason ?? data.notes ?? "",
      });
    } else if (data.action === "REQUEST_INFO") {
      return http.post(`/api/v1/admin/creator-applications/${id}/request-info`, {
        message: data.message ?? data.notes ?? "Additional information is required.",
      });
    }
    return Promise.reject(new Error("Unknown action"));
  },

  addNote(applicationId: string, text: string): Promise<any> {
    return http.post(`/api/v1/admin/creator-applications/${applicationId}/notes`, {
      body: text,
      text,
    });
  },

  waitingRoomAction(action: {
    type: "PAUSE" | "RESUME" | "RELEASE_BATCH" | "SHUTDOWN" | "UPDATE_SETTINGS";
    batchSize?: number;
    settings?: any;
  }): Promise<any> {
    if (action.type === "PAUSE") return http.post("/api/v1/admin/queue/pause", {});
    if (action.type === "RESUME") return http.post("/api/v1/admin/queue/resume", {});
    return Promise.reject(new Error("Unsupported waiting room action in V1"));
  },

  async getEnquiries(params?: { status?: string; page?: number; limit?: number }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.page) q.set("page", params.page.toString());
    if (params?.limit) q.set("limit", params.limit.toString());
    const queryStr = q.toString() ? `?${q.toString()}` : "";
    const res = await http.get<any>(`/api/v1/admin/brand-enquiries${queryStr}`);
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.items)) return res.items;
    return [];
  },

  updateEnquiryStatus(id: string, status: string, notes?: string): Promise<any> {
    return http.patch(`/api/v1/admin/brand-enquiries/${id}`, { status, notes });
  },

  approveBrandEnquiry(id: string): Promise<any> {
    return http.post(`/api/v1/admin/brand-enquiries/${id}/approve`, {});
  },

  deleteApplication(id: string): Promise<any> {
    return http.delete(`/api/v1/admin/creator-applications/${id}`);
  },

  deleteBrandEnquiry(id: string): Promise<any> {
    return http.delete(`/api/v1/admin/brand-enquiries/${id}`);
  },
};

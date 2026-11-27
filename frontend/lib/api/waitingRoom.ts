import { http } from "./client";

export interface QueueStatus {
  queueReference: string;
  queueNumber: number;
  position: number;
  status: "WAITING" | "ADMITTED" | "EXPIRED" | "CANCELLED";
  isAdmitted: boolean;
  admissionToken?: string;
  admittedAt?: string;
  expiresAt?: string;
  headline: string;
  supportingText: string;
  lastUpdated: string;
}

export const waitingRoom = {
  check(params: { email?: string; idempotencyKey?: string }): Promise<{
    allowed: boolean;
    admissionToken?: string;
    reason?: string;
    message?: string;
    queueEntry?: any;
  }> {
    return http.post("/api/waiting-room/check", params);
  },

  join(params: { email?: string; idempotencyKey?: string }): Promise<QueueStatus> {
    return http.post<QueueStatus>("/api/waiting-room/join", params);
  },

  getStatus(ref: string): Promise<QueueStatus> {
    return http.get<QueueStatus>(`/api/waiting-room/status/${ref}`);
  },

  getConfig(): Promise<{ isEnabled: boolean; isPaused: boolean; isEmergencyShutdown: boolean }> {
    return http.get("/api/waiting-room/config");
  },
};

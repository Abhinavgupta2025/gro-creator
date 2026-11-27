import { auth } from "./auth";
import { dashboard } from "./dashboard";
import { instagram } from "./instagram";
import { workflows } from "./workflows";
import { workspaces } from "./workspaces";
import { creators } from "./creators";
import { waitingRoom } from "./waitingRoom";
import { brands } from "./brands";
import { campaigns } from "./campaigns";
import { admin } from "./admin";

export const api = {
  auth,
  dashboard,
  instagram,
  workflows,
  workspaces,
  creators,
  waitingRoom,
  brands,
  campaigns,
  admin,
};

export { ApiClientError, errorMessage, toFormErrors, http, request } from "./client";
export type { RequestOptions } from "./client";
export type { AuthResult } from "./auth";
export type { DashboardOverview } from "./dashboard";
export type { CreatorSummary, CreatorDetail, CreatorListResponse } from "./creators";
export type { QueueStatus } from "./waitingRoom";
export type { CampaignItem } from "./campaigns";
export type { AdminMetrics } from "./admin";

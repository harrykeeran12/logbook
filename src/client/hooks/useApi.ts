const BASE = "/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, body.error || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  pilots: {
    list: () => request<import("../../shared/types.js").Pilot[]>("/pilots"),
    get: (id: string) =>
      request<import("../../shared/types.js").Pilot>(`/pilots/${id}`),
    create: (pilotName: string) =>
      request<import("../../shared/types.js").Pilot>("/pilots", {
        method: "POST",
        body: JSON.stringify({ pilotName }),
      }),
    update: (id: string, pilotName: string) =>
      request<import("../../shared/types.js").Pilot>(`/pilots/${id}`, {
        method: "PUT",
        body: JSON.stringify({ pilotName }),
      }),
    delete: (id: string) =>
      request<void>(`/pilots/${id}`, { method: "DELETE" }),
  },
  planes: {
    list: () => request<import("../../shared/types.js").Plane[]>("/planes"),
    get: (id: string) =>
      request<import("../../shared/types.js").Plane>(`/planes/${id}`),
    create: (
      planeName: string,
      transponderCode?: string | null,
      transponderType?: string | null,
    ) =>
      request<import("../../shared/types.js").Plane>("/planes", {
        method: "POST",
        body: JSON.stringify({ planeName, transponderCode, transponderType }),
      }),
    update: (
      id: string,
      planeName: string,
      transponderCode?: string | null,
      transponderType?: string | null,
    ) =>
      request<import("../../shared/types.js").Plane>(`/planes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ planeName, transponderCode, transponderType }),
      }),
    delete: (id: string) =>
      request<void>(`/planes/${id}`, { method: "DELETE" }),
  },
  logs: {
    list: () => request<import("../../shared/types.js").FlightLog[]>("/logs"),
    create: (data: {
      pilotID: string;
      planeID: string;
      startDatetime: string;
      endDatetime: string;
      notes?: string | null;
      category?: string | null;
    }) =>
      request<import("../../shared/types.js").FlightLog>("/logs", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (
      id: string,
      data: {
        pilotID?: string;
        planeID?: string;
        startDatetime?: string;
        endDatetime?: string;
        notes?: string | null;
        category?: string | null;
      },
    ) =>
      request<import("../../shared/types.js").FlightLog>(`/logs/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) => request<void>(`/logs/${id}`, { method: "DELETE" }),
  },
  reports: {
    pilots: () =>
      request<import("../../shared/types.js").ReportRow[]>("/reports/pilots"),
    planes: () =>
      request<import("../../shared/types.js").ReportRow[]>("/reports/planes"),
  },
};

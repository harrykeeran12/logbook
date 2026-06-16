export interface Pilot {
  pilotID: string;
  pilotName: string;
}

export interface Plane {
  planeID: string;
  planeName: string;
  transponderCode: string | null;
  transponderType: string | null;
}

export interface FlightLog {
  logID: string;
  pilotID: string | null;
  planeID: string | null;
  startDatetime: string;
  endDatetime: string;
  notes: string | null;
  category: string | null;
  pilot?: Pilot | null;
  plane?: Plane | null;
}

export interface CategoryBreakdown {
  category: string | null;
  totalHours: number;
  flightCount: number;
}

export interface ReportRow {
  id: string;
  name: string;
  totalHours: number;
  flightCount: number;
  categories: CategoryBreakdown[];
}

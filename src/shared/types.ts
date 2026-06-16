export interface Pilot {
  pilotID: string;
  pilotName: string;
}

export interface Plane {
  planeID: string;
  planeName: string;
  transponderCode: string | null;
}

export interface FlightLog {
  logID: string;
  pilotID: string | null;
  planeID: string | null;
  startDatetime: string;
  endDatetime: string;
  pilot?: Pilot | null;
  plane?: Plane | null;
}

export interface ReportRow {
  id: string;
  name: string;
  totalHours: number;
  flightCount: number;
}

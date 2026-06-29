export interface Pilot {
  pilotID: string;
  pilotName: string;
}

export interface Owner {
  ownerID: string;
  ownerName: string;
  address: string;
  billingAddress: string;
  telephoneNumber: string;
  emailAddress: string;
  mobileNumber: string;
  accountNumber: string;
}

export type TransponderType = "ADSB" | "MODE_S";

export interface Plane {
  planeID: string;
  planeName: string;
  transponderCode: string | null;
  transponderType: TransponderType;
  ownerOwnerID: string;
  owner?: Owner;
  aircraftHours: string;
  engineHours: string;
  propellerHours: string;
  totalFlights: number;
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

export type Status = "Complied" | "NotComplied";
export type ModType = "AirworthinessDirective" | "ServiceBulletin" | "Modification";

export interface ModificationDoc {
  equipmentID: string;
  subject: string;
  dateOfModification: string;
  status: Status;
  type: ModType;
  planePlaneID: string;
  plane?: Plane;
  modificationNotes: string | null;
  partID: string;
  serialNo: string;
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

/** Field names follow the wire format (`digitalapproval/Modules/CarReservation`). */

export type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type ReservationType = 'VEHICLE' | 'GRAB_CODE';
export type TripCategory = 'RETURN' | 'PICKUP' | 'DROP_OFF' | 'MULTIPLE';
export type DriveMode = 'SELF_DRIVE' | 'WITH_DRIVER';

/** Not narrowed: the backend may add a status, and the app shows an unknown one as it is. */
export type ReservationStatus = 'AWAITING PROCESS' | 'CONFIRMED' | 'REJECTED' | 'CANCELED';

export type BookingVehicle = {
  uuid: string;
  name: string;
  plate_number: string | null;
  color: string | null;
};

export type BookingDriver = {
  uuid: string;
  name: string;
  phone: string | null;
  /** HH:MM, always the vehicle's time. */
  start_time: string | null;
  end_time: string | null;
};

/** One row of a list. */
export type ReservationSummary = {
  uuid: string;
  /** CR-YYYYMM-NNNNN */
  number: string;
  type: ReservationType;
  type_label: string;
  category: TripCategory | null;
  category_label: string | null;
  drive_mode: DriveMode | null;
  mode_label: string | null;
  status: string;
  purpose: string;
  /** "Origin → Destination", or the first leg and a count for several. */
  route: string;
  route_count: number;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM. Null for a Grab Code booking. */
  start_time: string | null;
  end_time: string | null;
  vehicle: BookingVehicle | null;
  driver: BookingDriver | null;
  booker: string;
  booker_email: string;
  is_owner: boolean;
  is_past: boolean;
  /** Only in `GET /grab-bookings` and the detail, and only for the booker and a processor. */
  grab_codes?: string[];
  created_at: string | null;
};

export type ReservationRoute = { sequence: number; origin: string; destination: string };

/** Another booking that already holds the same vehicle or driver at the same time. */
export type AcceptConflict = {
  /** `VEHICLE` or `DRIVER` */
  resource: string;
  resource_label: string;
  number: string | null;
  booker: string;
  status: string;
  time_label: string;
};

export type ApprovalLog = {
  status: string;
  remarks: string | null;
  by: string | null;
  at: string | null;
};

export type ReservationDetail = ReservationSummary & {
  grab_codes: string[];
  routes: ReservationRoute[];
  /** "08:00 - 08:30". Empty for a Grab Code booking. */
  vehicle_slots: string[];
  status_remarks: string | null;
  is_auto_canceled: boolean;
  processed_by: string | null;
  processed_at: string | null;
  /** The server decides all three for the signed-in user. */
  can_edit: boolean;
  can_cancel: boolean;
  can_process: boolean;
  /** ISO 8601. Set while CONFIRMED: the end of the day a processor may still change it. */
  change_deadline: string | null;
  /** Only when `can_process`. While not empty, `accept` is refused (409). */
  accept_conflicts: AcceptConflict[];
  /** Only for a Grab Code booking a processor may handle: valid codes on the date, and needed. */
  grab_stock: number | null;
  grab_needed: number | null;
  approvals: ApprovalLog[];
};

export type OptionVehicle = {
  uuid: string;
  name: string;
  plate_number: string | null;
  capacity: number | null;
  color: string | null;
  description: string | null;
};

export type OptionDriver = {
  uuid: string;
  name: string;
  phone: string | null;
  description: string | null;
};

export type Choice<T extends string = string> = { value: T; label: string };

export type ReservationOptions = {
  vehicles: OptionVehicle[];
  drivers: OptionDriver[];
  /** Half-hour slots such as "08:00 - 08:30". */
  slots: string[];
  types: ReservationType[];
  categories: Choice<TripCategory>[];
  drive_modes: Choice<DriveMode>[];
  /** Most legs of a Grab Code or Multiple Destination booking. */
  max_routes: number;
};

export type BoardBooking = {
  uuid: string;
  number: string;
  /** HH:MM */
  start: string;
  end: string;
  time_label: string;
  status: string;
  mode_label: string | null;
  booker: string;
  vehicle_name: string | null;
  driver_name: string | null;
  route: string;
  is_mine: boolean;
};

export type BoardVehicle = OptionVehicle & { bookings: BoardBooking[] };
export type BoardDriver = Omit<OptionDriver, 'description'> & { bookings: BoardBooking[] };
export type Board = { vehicles: BoardVehicle[]; drivers: BoardDriver[] };

/** A confirmed booking that locks a vehicle's or driver's time. */
export type ConfirmedItem = {
  number: string;
  booker: string;
  time_label: string;
  slots: string[];
};

/** `uuid` of the vehicle or driver -> the confirmed bookings holding it. */
export type ConfirmedSchedule = {
  vehicles: Record<string, ConfirmedItem[]>;
  drivers: Record<string, ConfirmedItem[]>;
};

/** The four lists. `awaiting` and `all` are for a processor (`process_car_reservation`). */
export type ListView = 'mine' | 'grab' | 'all' | 'awaiting';

export type ListFilters = {
  view: ListView;
  /** Include bookings from the past (mine and all). Default: today and later. */
  history: boolean;
  /** Grab Code list only: one status, or `all`. */
  grabStatus: string;
};

export type RouteLeg = { origin: string; destination: string };

/** What the person fills in. `slots` is the vehicle's time, or the Grab time for a Grab Code. */
export type BookingDraft = {
  type: ReservationType | null;
  category: TripCategory | null;
  driveMode: DriveMode | null;
  vehicleUuid: string | null;
  driverUuid: string | null;
  /** YYYY-MM-DD */
  date: string;
  slots: string[];
  purpose: string;
  routes: RouteLeg[];
};

/** What the form sends to `POST /` and `PUT /{uuid}`. */
export type SaveBody = {
  type: ReservationType;
  trip_category?: TripCategory;
  purpose: string;
  routes: RouteLeg[];
  reservation_date: string;
  vehicle_uuid?: string;
  drive_mode?: DriveMode;
  vehicle_slots?: string[];
  driver_uuid?: string;
  /** Not in the API docs, but the backend requires it for a Grab Code booking. */
  grab_slots?: string[];
};

/** What a processor sends to `POST /{uuid}/reschedule`. */
export type RescheduleDraft = {
  type: ReservationType | null;
  driveMode: DriveMode | null;
  vehicleUuid: string | null;
  driverUuid: string | null;
  slots: string[];
};

export type RescheduleBody = {
  type: ReservationType;
  vehicle_uuid?: string;
  drive_mode?: DriveMode;
  driver_uuid?: string;
  vehicle_slots?: string[];
};

export type ReservationActionInput =
  | { action: 'accept' }
  | { action: 'grab_code' }
  | { action: 'cancel'; remarks: string }
  | { action: 'reject'; remarks: string }
  | { action: 'reschedule'; body: RescheduleBody };

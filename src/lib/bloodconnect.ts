export type BloodGroup =
  | "A_POSITIVE"
  | "A_NEGATIVE"
  | "B_POSITIVE"
  | "B_NEGATIVE"
  | "AB_POSITIVE"
  | "AB_NEGATIVE"
  | "O_POSITIVE"
  | "O_NEGATIVE";

export type BloodRequestStatus =
  | "PENDING"
  | "COORDINATING"
  | "SCHEDULED"
  | "FULFILLED"
  | "CANCELLED";

export type AccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type StaffRole = "COORDINATOR" | "MEDICAL_VERIFIER" | "HOSPITAL_ADMIN";
export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
export type BloodComponent =
  | "WHOLE_BLOOD"
  | "RED_CELLS"
  | "PLATELETS"
  | "PLASMA";
export type DonationStatus =
  | "SCHEDULED"
  | "COLLECTED"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";
export type InventoryOperation = "ADD" | "REMOVE" | "RESERVE" | "RELEASE";

export type Donor = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactPhone: string;
  status: AccountStatus;
  verificationStatus: VerificationStatus;
  bloodGroup: BloodGroup | null;
};

export type RequestCandidate = Pick<
  Donor,
  "id" | "firstName" | "lastName" | "bloodGroup" | "verificationStatus"
>;

export type StaffMember = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  hospitalId: string;
  role: StaffRole;
  status: AccountStatus;
};

export type Hospital = {
  id: string;
  name: string;
  city: string;
  contactPhone: string;
};

export type BloodRequest = {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  units: number;
  hospitalId: string;
  requiredBy: string | null;
  status: BloodRequestStatus;
  createdAt: string;
  updatedAt: string;
  hospital?: Hospital;
  candidates: RequestCandidate[];
  pendingAt: string | null;
  coordinatingAt: string | null;
  scheduledAt: string | null;
  fulfilledAt: string | null;
  cancelledAt: string | null;
};

export type InventoryStock = {
  id: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  availableUnits: number;
  reservedUnits: number;
};

export type HospitalInventory = {
  id: string;
  hospitalId: string;
  stocks: InventoryStock[];
};

export type AppointmentSlot = {
  id: string;
  startsAt: string;
  capacity: number;
  bookedCount: number;
  availableCapacity: number;
};

export type Donation = {
  id: string;
  donorId: string;
  hospitalId: string;
  requestId: string | null;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  expiresAt: string | null;
  status: DonationStatus;
  scheduledAt: string | null;
  collectedAt: string | null;
  verifiedAt: string | null;
  rejectedAt: string | null;
  expiredAt: string | null;
  createdAt: string;
  updatedAt: string;
  donor?: Pick<Donor, "id" | "firstName" | "lastName" | "bloodGroup">;
  hospital?: Pick<Hospital, "id" | "name">;
  bloodRequest?: { id: string; status: BloodRequestStatus } | null;
  appointmentSlot?: Pick<AppointmentSlot, "id" | "startsAt" | "capacity"> | null;
};

export function formatBloodGroup(group: BloodGroup | null | undefined) {
  if (!group) return "Not provided";
  return group.replace("_POSITIVE", "+").replace("_NEGATIVE", "-");
}

export function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

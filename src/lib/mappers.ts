// Turns database rows (from Prisma) into model objects (from the class diagram).
import type {
  Garage as GarageRow,
  Rental as RentalRow,
  User as UserRow,
  Vehicle as VehicleRow,
} from "@/generated/prisma/client";
import { Garage } from "@/models/garage";
import { Rental } from "@/models/rental";
import type { GarageStatus, GarageType, RentalType, Role, UserStatus, VehicleType } from "@/models/types";
import { User } from "@/models/user";
import { Vehicle } from "@/models/vehicle";

export type { GarageRow, RentalRow, UserRow, VehicleRow };

/** A rental row together with its garage and vehicle rows. */
export type RentalWithDetails = RentalRow & { garage: GarageRow; vehicle: VehicleRow };

/** A rental row together with its garage, vehicle and tenant rows. */
export type RentalWithTenant = RentalWithDetails & { user: UserRow };

export function toUser(row: UserRow): User {
  return new User(
    row.id,
    row.nik,
    row.fullName,
    row.phone,
    row.email,
    row.passwordHash,
    row.role as Role,
    row.status as UserStatus,
  );
}

export function toGarage(row: GarageRow): Garage {
  return new Garage(row.id, row.type as GarageType, row.dailyPrice, row.kwhPrice ?? 0, row.status as GarageStatus);
}

export function toVehicle(row: VehicleRow): Vehicle {
  return Vehicle.create(
    row.type as VehicleType,
    row.id,
    row.plateNumber,
    row.brandModel,
    row.batteryKwh,
    row.batteryPercent,
  );
}

/** Turns a rental row (with its garage and vehicle rows) into a Rental object. */
export function toRental(row: RentalWithDetails): Rental {
  const rental = new Rental(
    row.id,
    row.rentalType as RentalType,
    row.days,
    row.startDate,
    toGarage(row.garage),
    toVehicle(row.vehicle),
    row.paymentProofUrl,
  );
  rental.endDate = row.endDate; // the saved end date (it may have been extended)
  return rental;
}

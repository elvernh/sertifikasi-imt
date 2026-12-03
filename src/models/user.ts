// A user of the app: an admin or a tenant (penyewa).
import bcrypt from "bcryptjs";
import type { Role, UserStatus } from "./types";

export class User {
  constructor(
    readonly id: number,
    readonly nik: string,
    readonly fullName: string,
    readonly phone: string,
    readonly email: string,
    private passwordHash: string,
    readonly role: Role,
    public status: UserStatus,
  ) {}

  // Use case diagram: "Log in" (after login, admin goes to /admin, tenant to /tenant)
  isAdmin(): boolean {
    return this.role === "ADMIN";
  }

  // Use case diagram: "New Rental" (only an approved tenant may rent)
  /** Tenants can only rent after the admin approves them. */
  isApproved(): boolean {
    return this.status === "APPROVED";
  }

  // Use case diagram: "Log in" (actor: Admin, Tenant)
  /** Compares the typed password with the saved hash. */
  checkPassword(plain: string): Promise<boolean> {
    return bcrypt.compare(plain, this.passwordHash);
  }

  // Use case diagram: "Verify registration" (actor: Admin)
  approve(): void {
    this.status = "APPROVED";
  }

  // Use case diagram: "Verify registration" (actor: Admin)
  reject(): void {
    this.status = "REJECTED";
  }
}

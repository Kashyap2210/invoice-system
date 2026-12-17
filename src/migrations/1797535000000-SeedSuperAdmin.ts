import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

export class SeedSuperAdmin1797535000000 implements MigrationInterface {
  name = 'SeedSuperAdmin1797535000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!password) {
      throw new Error(
        'SUPERADMIN_PASSWORD is required to run SeedSuperAdmin1797535000000',
      );
    }

    const existing = await queryRunner.query(
      `SELECT id, role::text AS role, organization_id FROM "invoice_system"."user" WHERE username = $1 LIMIT 1`,
      ['kash1997'],
    );

    if (existing.length > 0) {
      const row = existing[0];

      if (row.role === 'TOAA' && row.organization_id === 0) {
        return;
      }

      throw new Error(
        `Username kash1997 already exists with role=${row.role}, organization_id=${row.organization_id}`,
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await queryRunner.query(
      `INSERT INTO "invoice_system"."user" ("created_by", "updated_by", "name", "username", "password", "contact_no", "email_id", "organization_id", "emergency_contact_name", "emergency_contact_no", "emergency_contact_email", "emergency_contact_relation", "address", "city", "state", "country", "zip_code", "aadhar_no", "pan_no", "role") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20::"invoice_system"."user_role_enum")`,
      [
        1,
        1,
        'Kashyap Solanki',
        'kash1997',
        passwordHash,
        '8487487845',
        'kashyapsolanki123@gmail.com',
        0,
        'Self',
        '0000000000',
        'emergency@example.com',
        'Self',
        '1 Admin St',
        'Bengaluru',
        'KA',
        'India',
        '560001',
        'ADMIN-AADHAAR',
        'ADMINPAN',
        'TOAA',
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "invoice_system"."user" WHERE username = $1 AND organization_id = $2 AND role::text = $3`,
      ['kash1997', 0, 'TOAA'],
    );
  }
}

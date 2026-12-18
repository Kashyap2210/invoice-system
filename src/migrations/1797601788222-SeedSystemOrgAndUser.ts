import * as bcrypt from 'bcrypt';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedSystemOrgAndUser1797601788222 implements MigrationInterface {
  name = 'SeedSystemOrgAndUser1797601788222';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const password =
      process.env.SYSTEM_USER_PASSWORD || '<YOUR_SYSTEM_USER_PASSWORD_HERE>';
    const passwordHash = await bcrypt.hash(password, 10);

    await queryRunner.query(`DELETE FROM "invoice_system"."user"`);
    await queryRunner.query(`DELETE FROM "invoice_system"."organization"`);

    const orgRows: Array<{ id: number }> = await queryRunner.query(
      `INSERT INTO "invoice_system"."organization"
        ("created_by", "updated_by", "name", "responsible_person_name", "primary_contact_no", "secondary_contact_No", "email", "address", "city", "zipcode", "state", "country", "status")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::"invoice_system"."organization_status_enum")
       RETURNING id`,
      [
        1,
        1,
        'The One Above All',
        'Kashyap Solanki',
        '1234567890',
        '1234567890',
        'kash.cdac@gmail.com',
        'Default Address',
        'Default City',
        'Default ZipCode',
        'Default State',
        'Default Country',
        'approved',
      ],
    );
    const organizationId = orgRows[0].id;

    await queryRunner.query(
      `INSERT INTO "invoice_system"."user"
        ("created_by", "updated_by", "name", "username", "password", "contact_no", "email_id", "organization_id", "emergency_contact_name", "emergency_contact_no", "emergency_contact_email", "emergency_contact_relation", "address", "city", "state", "country", "zip_code", "aadhar_no", "pan_no", "role")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20::"invoice_system"."user_role_enum")`,
      [
        1,
        1,
        'Kashyap Solanki',
        'kashyap@1997',
        passwordHash,
        '1234567890',
        'kash.cdac@gmail.com',
        organizationId,
        'Lorem',
        '1234567890',
        'kash.cdac@gmail.com',
        'self',
        'Default Address',
        'Default city',
        'Default state',
        'Default country',
        'Default zipcode',
        '123412341234',
        'ABCDE1234F',
        'TOAA',
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "invoice_system"."user" WHERE username = $1`,
      ['kashyap@1997'],
    );
    await queryRunner.query(
      `DELETE FROM "invoice_system"."organization" WHERE name = $1`,
      ['The One Above All'],
    );
  }
}

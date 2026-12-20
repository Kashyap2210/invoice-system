import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddHourlyBillingTenure1797602000000 implements MigrationInterface {
  name = 'AddHourlyBillingTenure1797602000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" TYPE text`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."billing_billing_rate_tenure_enum_new" AS ENUM('monthly', 'daily', 'hourly')`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" TYPE "invoice_system"."billing_billing_rate_tenure_enum_new" USING "billing_rate_tenure"::text::"invoice_system"."billing_billing_rate_tenure_enum_new"`,
    );
    await queryRunner.query(
      `DROP TYPE "invoice_system"."billing_billing_rate_tenure_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "invoice_system"."billing_billing_rate_tenure_enum_new" RENAME TO "billing_billing_rate_tenure_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" SET DEFAULT 'monthly'`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing-line-item" ALTER COLUMN "tenure_value" TYPE numeric(10,2) USING "tenure_value"::numeric`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing-line-item" ALTER COLUMN "normalized_tenure_in_days" TYPE numeric(10,2) USING "normalized_tenure_in_days"::numeric`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing-line-item" ALTER COLUMN "tenure_value" TYPE integer USING round("tenure_value")::integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing-line-item" ALTER COLUMN "normalized_tenure_in_days" TYPE integer USING round("normalized_tenure_in_days")::integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" TYPE text`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."billing_billing_rate_tenure_enum_old" AS ENUM('monthly', 'daily')`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" TYPE "invoice_system"."billing_billing_rate_tenure_enum_old" USING "billing_rate_tenure"::text::"invoice_system"."billing_billing_rate_tenure_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "invoice_system"."billing_billing_rate_tenure_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "invoice_system"."billing_billing_rate_tenure_enum_old" RENAME TO "billing_billing_rate_tenure_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."billing" ALTER COLUMN "billing_rate_tenure" SET DEFAULT 'monthly'`,
    );
  }
}

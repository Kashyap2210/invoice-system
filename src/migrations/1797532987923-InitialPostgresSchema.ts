import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialPostgresSchema1797532987923 implements MigrationInterface {
  name = 'InitialPostgresSchema1797532987923';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."user_role_enum" AS ENUM('TOAA', 'OWNER', 'STAFF')`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."user" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "name" character varying(256) NOT NULL, "username" character varying(256) NOT NULL, "password" character varying(256) NOT NULL, "contact_no" character varying(64) NOT NULL, "email_id" character varying(128) NOT NULL, "organization_id" integer NOT NULL, "emergency_contact_name" character varying(256) NOT NULL, "emergency_contact_no" character varying(64) NOT NULL, "emergency_contact_email" character varying(128) NOT NULL, "emergency_contact_relation" character varying(128) NOT NULL, "address" character varying(512) NOT NULL, "city" character varying(128) NOT NULL, "state" character varying(128) NOT NULL, "country" character varying(128) NOT NULL, "zip_code" character varying(64) NOT NULL, "aadhar_no" character varying(32) NOT NULL, "aadhar_url" character varying(512), "pan_no" character varying(16) NOT NULL, "pan_url" character varying(512), "is_responsible_person" boolean NOT NULL DEFAULT false, "role" "invoice_system"."user_role_enum" NOT NULL, CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."organization_template_name_enum" AS ENUM('royal-steel-furniture.template.html')`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."organization_status_enum" AS ENUM('pending', 'approved', 'rejected', 'suspended', 'deleted')`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."organization" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "name" character varying(512) NOT NULL, "responsible_person_name" character varying(512) NOT NULL, "primary_contact_no" character varying(64) NOT NULL, "secondary_contact_No" character varying(64) NOT NULL, "email" character varying(128) NOT NULL, "temp_password" character varying(256), "address" character varying(512) NOT NULL, "city" character varying(128) NOT NULL, "zipcode" character varying(64) NOT NULL, "state" character varying(128) NOT NULL, "country" character varying(128) NOT NULL, "template_name" "invoice_system"."organization_template_name_enum", "status" "invoice_system"."organization_status_enum" NOT NULL DEFAULT 'pending', "account_no" character varying(512), "ifsc_code" character varying(512), "gst_number" character varying(512), CONSTRAINT "PK_472c1f99a32def1b0abb219cd67" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."rate_currency_enum" AS ENUM('INR')`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."rate" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "currency" "invoice_system"."rate_currency_enum" NOT NULL, "inventory_id" integer NOT NULL, "organization_id" integer NOT NULL, "rate" numeric(10,2) NOT NULL, "start_date" character varying(16), "end_date" character varying(16), CONSTRAINT "PK_2618d0d38af322d152ccc328f33" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."inventory" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "name" character varying(256) NOT NULL, "category_id" integer NOT NULL, "description" character varying(512) NOT NULL, "organization_id" integer NOT NULL, CONSTRAINT "PK_82aa5da437c5bbfb80703b08309" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."category" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "name" character varying(256) NOT NULL, "organization_id" integer NOT NULL, "description" character varying(512), CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."client" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "name" character varying(512) NOT NULL, "reference_client_id" integer, "organization_id" integer NOT NULL, "primary_contact_name" character varying(256) NOT NULL, "primary_contact_number" character varying(64) NOT NULL, "primary_contact_email" character varying(128) NOT NULL, "address" character varying(512) NOT NULL, "zip_code" character varying(64) NOT NULL, "city" character varying(128) NOT NULL, "state" character varying(128) NOT NULL, "country" character varying(128) NOT NULL, CONSTRAINT "PK_96da49381769303a6515a8785c7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."invoice-sequence" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "billing_id" integer, "invoice_no" character varying(512), CONSTRAINT "PK_cc9d3d1617410fda0979debea9b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."billing_billing_rate_tenure_enum" AS ENUM('monthly', 'daily')`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."billing_status_enum" AS ENUM('pending_approval', 'approved', 'cancelled', 'settled', 'rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."billing" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "start_date" character varying(12) NOT NULL, "billing_rate_tenure" "invoice_system"."billing_billing_rate_tenure_enum" NOT NULL DEFAULT 'monthly', "end_date" character varying(12) NOT NULL, "client_id" integer NOT NULL, "organization_id" integer NOT NULL, "invoice_no" character varying(128) NOT NULL, "invoice_url" character varying(512), "reference_client_id" integer, "total_amount" numeric(10,2) NOT NULL, "discount" integer NOT NULL, "account_no" character varying(512), "ifsc_code" character varying(512), "gst_number" character varying(512), "net_billing_amount" numeric(10,2) NOT NULL, "status" "invoice_system"."billing_status_enum" NOT NULL DEFAULT 'pending_approval', CONSTRAINT "UQ_8ae5c4ee92b5422e148e51a2325" UNIQUE ("invoice_no"), CONSTRAINT "PK_d9043caf3033c11ed3d1b29f73c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."billing-line-item_status_enum" AS ENUM('updated', 'deleted', 'active')`,
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_system"."billing-line-item" ("created_on" TIMESTAMP NOT NULL DEFAULT now(), "updated_on" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer NOT NULL, "updated_by" integer NOT NULL, "id" SERIAL NOT NULL, "billing_id" integer NOT NULL, "tenure_value" integer NOT NULL, "normalized_tenure_in_days" integer NOT NULL, "inventory_id" integer NOT NULL, "rate_id" integer, "description" character varying(512) NOT NULL, "rate_amount" numeric(10,2) NOT NULL, "discount" integer, "quantity" integer NOT NULL, "total_amount" numeric(10,2), "start_date" character varying(16), "end_date" character varying(16), "status" "invoice_system"."billing-line-item_status_enum" NOT NULL DEFAULT 'active', CONSTRAINT "PK_13dd1428509e375587576fc552b" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "invoice_system"."billing-line-item"`);
    await queryRunner.query(
      `DROP TYPE "invoice_system"."billing-line-item_status_enum"`,
    );
    await queryRunner.query(`DROP TABLE "invoice_system"."billing"`);
    await queryRunner.query(`DROP TYPE "invoice_system"."billing_status_enum"`);
    await queryRunner.query(
      `DROP TYPE "invoice_system"."billing_billing_rate_tenure_enum"`,
    );
    await queryRunner.query(`DROP TABLE "invoice_system"."invoice-sequence"`);
    await queryRunner.query(`DROP TABLE "invoice_system"."client"`);
    await queryRunner.query(`DROP TABLE "invoice_system"."category"`);
    await queryRunner.query(`DROP TABLE "invoice_system"."inventory"`);
    await queryRunner.query(`DROP TABLE "invoice_system"."rate"`);
    await queryRunner.query(`DROP TYPE "invoice_system"."rate_currency_enum"`);
    await queryRunner.query(`DROP TABLE "invoice_system"."organization"`);
    await queryRunner.query(
      `DROP TYPE "invoice_system"."organization_status_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "invoice_system"."organization_template_name_enum"`,
    );
    await queryRunner.query(`DROP TABLE "invoice_system"."user"`);
    await queryRunner.query(`DROP TYPE "invoice_system"."user_role_enum"`);
  }
}

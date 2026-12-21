import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveOrganizationTemplateName1797603000000
  implements MigrationInterface
{
  name = 'RemoveOrganizationTemplateName1797603000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."organization" DROP COLUMN "template_name"`,
    );
    await queryRunner.query(
      `DROP TYPE "invoice_system"."organization_template_name_enum"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "invoice_system"."organization_template_name_enum" AS ENUM('royal-steel-furniture.template.html')`,
    );
    await queryRunner.query(
      `ALTER TABLE "invoice_system"."organization" ADD "template_name" "invoice_system"."organization_template_name_enum"`,
    );
  }
}

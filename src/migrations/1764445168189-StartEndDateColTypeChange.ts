import { MigrationInterface, QueryRunner } from "typeorm";

export class StartEndDateColTypeChange1764444235303 implements MigrationInterface {
    name = 'StartEndDateColTypeChange1764444235303';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Change the type
        await queryRunner.query(`
            ALTER TABLE \`billing\` 
            MODIFY \`start_date\` VARCHAR(12) NOT NULL;
        `);

        await queryRunner.query(`
            ALTER TABLE \`billing\` 
            MODIFY \`end_date\` VARCHAR(12) NOT NULL;
        `);

        // 2. Convert existing values
        await queryRunner.query(`
            UPDATE \`billing\` 
            SET \`start_date\` = DATE_FORMAT(\`start_date\`, '%Y%m%d');
        `);

        await queryRunner.query(`
            UPDATE \`billing\` 
            SET \`end_date\` = DATE_FORMAT(\`end_date\`, '%Y%m%d');
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Reverse the data format using STR_TO_DATE
        await queryRunner.query(`
            UPDATE \`billing\`
            SET \`start_date\` = STR_TO_DATE(\`start_date\`, '%Y%m%d');
        `);

        await queryRunner.query(`
            UPDATE \`billing\`
            SET \`end_date\` = STR_TO_DATE(\`end_date\`, '%Y%m%d');
        `);

        // Change type back to DATE
        await queryRunner.query(`
            ALTER TABLE \`billing\` 
            MODIFY \`start_date\` DATE NOT NULL;
        `);

        await queryRunner.query(`
            ALTER TABLE \`billing\` 
            MODIFY \`end_date\` DATE NOT NULL;
        `);
    }
}

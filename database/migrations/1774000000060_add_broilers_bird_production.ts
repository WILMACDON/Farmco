import { BaseSchema } from '@adonisjs/lucid/schema'

const PRODUCTION_VALUES = `('laying', 'non_laying', 'chick', 'broilers')`
const PREVIOUS_VALUES = `('laying', 'non_laying', 'chick')`

export default class extends BaseSchema {
  async up() {
    if (this.db.dialect.name !== 'postgres') return

    this.schema.raw(`
      ALTER TABLE bird_stocks DROP CONSTRAINT IF EXISTS bird_stocks_production_check;
      ALTER TABLE bird_stocks ADD CONSTRAINT bird_stocks_production_check CHECK (production IN ${PRODUCTION_VALUES});

      ALTER TABLE bird_records DROP CONSTRAINT IF EXISTS bird_records_production_check;
      ALTER TABLE bird_records ADD CONSTRAINT bird_records_production_check CHECK (production IN ${PRODUCTION_VALUES});

      ALTER TABLE bird_records DROP CONSTRAINT IF EXISTS bird_records_to_production_check;
      ALTER TABLE bird_records ADD CONSTRAINT bird_records_to_production_check CHECK (to_production IN ${PRODUCTION_VALUES});
    `)
  }

  async down() {
    if (this.db.dialect.name !== 'postgres') return

    this.schema.raw(`
      ALTER TABLE bird_stocks DROP CONSTRAINT IF EXISTS bird_stocks_production_check;
      ALTER TABLE bird_stocks ADD CONSTRAINT bird_stocks_production_check CHECK (production IN ${PREVIOUS_VALUES});

      ALTER TABLE bird_records DROP CONSTRAINT IF EXISTS bird_records_production_check;
      ALTER TABLE bird_records ADD CONSTRAINT bird_records_production_check CHECK (production IN ${PREVIOUS_VALUES});

      ALTER TABLE bird_records DROP CONSTRAINT IF EXISTS bird_records_to_production_check;
      ALTER TABLE bird_records ADD CONSTRAINT bird_records_to_production_check CHECK (to_production IN ${PREVIOUS_VALUES});
    `)
  }
}

import { BaseSchema } from '@adonisjs/lucid/schema'
import { stringPrimaryKey } from '#database/helpers/primary_key'

export default class extends BaseSchema {
  protected tableName = 'sessions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      stringPrimaryKey(table, this).unique()
      table.text('data').notNullable()
      table.string('user_id').nullable().index()
      table.timestamp('expires_at').notNullable().index()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}

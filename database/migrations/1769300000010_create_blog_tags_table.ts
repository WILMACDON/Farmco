import { BaseSchema } from '@adonisjs/lucid/schema'
import { stringPrimaryKey } from '#database/helpers/primary_key'

export default class extends BaseSchema {
  protected tableName = 'blog_tags'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      stringPrimaryKey(table, this).unique()

      table.string('name').notNullable()
      table.string('slug').notNullable().unique()

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}

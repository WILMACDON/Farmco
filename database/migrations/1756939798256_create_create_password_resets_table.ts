import { BaseSchema } from '@adonisjs/lucid/schema'
import { stringPrimaryKey } from '#database/helpers/primary_key'

export default class extends BaseSchema {
  protected tableName = 'password_resets'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      stringPrimaryKey(table, this).unique()
      table.string('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('email').notNullable()
      table.string('token').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
      table.timestamp('expires_at').notNullable()

      table.string('type').defaultTo('password_reset').notNullable()

      table.index(['type'])
      table.index(['email'])
      table.index(['token'])
      table.index(['user_id'])
      table.index(['expires_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}

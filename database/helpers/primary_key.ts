import type { BaseSchema } from '@adonisjs/lucid/schema'
import type { Knex } from 'knex'

/**
 * String primary key. Postgres keeps the nanoid() DB default;
 * SQLite cannot use that expression, so the app assigns IDs in beforeCreate.
 */
export function stringPrimaryKey(
  table: Knex.CreateTableBuilder,
  schema: BaseSchema,
  columnName = 'id'
) {
  const column = table.string(columnName).notNullable()
  if (schema.db.dialect.name === 'postgres') {
    column.defaultTo(schema.raw('nanoid()'))
  }
  return column.primary()
}

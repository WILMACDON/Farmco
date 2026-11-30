import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'orders'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('order_number').unsigned().nullable()
    })

    this.defer(async (db) => {
      if (this.db.dialect.name === 'postgres') {
        await db.rawQuery(`
          WITH numbered AS (
            SELECT
              id,
              ROW_NUMBER() OVER (
                PARTITION BY workspace_id
                ORDER BY created_at ASC, id ASC
              )::int AS rn
            FROM orders
          )
          UPDATE orders
          SET order_number = numbered.rn
          FROM numbered
          WHERE orders.id = numbered.id
        `)
        return
      }

      const rows = await db
        .from(this.tableName)
        .select('id', 'workspace_id', 'created_at')
        .orderBy([
          { column: 'workspace_id', order: 'asc' },
          { column: 'created_at', order: 'asc' },
          { column: 'id', order: 'asc' },
        ])

      const counters = new Map<string, number>()
      for (const row of rows) {
        const next = (counters.get(row.workspace_id) ?? 0) + 1
        counters.set(row.workspace_id, next)
        await db.from(this.tableName).where('id', row.id).update({ order_number: next })
      }
    })

    this.schema.alterTable(this.tableName, (table) => {
      table.integer('order_number').unsigned().notNullable().alter()
      table.unique(['workspace_id', 'order_number'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropUnique(['workspace_id', 'order_number'])
      table.dropColumn('order_number')
    })
  }
}

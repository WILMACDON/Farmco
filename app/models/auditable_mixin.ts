import { randomUUID } from 'node:crypto'
import { Audit, Auditable as PackageAuditable } from '@stouder-io/adonis-auditing'

type EventType = 'create' | 'update' | 'delete'

/**
 * Wraps @stouder-io/adonis-auditing so:
 * 1. Audit rows get an app-assigned UUID (SQLite has no nanoid() default).
 * 2. Audit writes reuse the model's transaction (avoids SQLite lock contention).
 */
export const Auditable: typeof PackageAuditable = (superclass) => {
  const ModelWithAudit = PackageAuditable(superclass)

  ModelWithAudit.prototype.$audit = async function $audit(
    this: InstanceType<typeof ModelWithAudit>,
    event: EventType,
    modelInstance: InstanceType<typeof ModelWithAudit>,
  ) {
    const emitter = await import('@adonisjs/core/services/emitter').then((m) => m.default)
    const auditing = await import('@stouder-io/adonis-auditing/services/main').then((m) => m.default)

    const auditedUser = await auditing.getUserForContext()
    const metadata = await auditing.getMetadataForContext()
    const audit = new Audit()
    // Package types id as number; app schema uses string UUIDs
    audit.id = randomUUID() as unknown as number
    audit.userType = auditedUser?.type ?? null
    audit.userId = auditedUser?.id ?? null
    audit.event = event
    audit.auditableType = modelInstance.constructor.name
    audit.auditableId = (modelInstance as { id: string | number }).id as unknown as number
    audit.oldValues = event === 'create' ? null : this.$auditValuesToSave
    audit.newValues = event === 'delete' ? null : this.$attributes
    audit.metadata = metadata

    const trx = this.$trx ?? modelInstance.$trx
    if (trx) audit.useTransaction(trx)

    await audit.save()
    await emitter.emit(`audit:${event}`, audit.id)
  }

  return ModelWithAudit
}

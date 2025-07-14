const INVOICE_STATUS_CREATED = 'CREATED'
const INVOICE_STATUS_DELIVERED = 'DELIVERED'
const INVOICE_STATUS_PAID = 'PAID'
const INVOICE_STATUS_REPLACED = 'REPLACED'
const INVOICE_STATUS_CANCELLED = 'CANCELLED'

let created = {value: INVOICE_STATUS_CREATED, labelId: 'invoice.status.CREATED'}
let delivered = {value: INVOICE_STATUS_DELIVERED, labelId: 'invoice.status.DELIVERED'}
let paid = {value: INVOICE_STATUS_PAID, labelId: 'invoice.status.PAID'}
let replaced = {value: INVOICE_STATUS_REPLACED, labelId: 'invoice.status.REPLACED'}
let cancelled = {value: INVOICE_STATUS_CANCELLED, labelId: 'invoice.status.CANCELLED'}

const getStatusMenuItems = (status, id) => {
    let items = []
    if (!id) {
        // New invoice
        items.push(created)
    } else if (status === INVOICE_STATUS_CREATED) {
        items.push(created, delivered, cancelled)
    } else if (status === INVOICE_STATUS_DELIVERED) {
        items.push(delivered, cancelled, paid)
    } else if (status === INVOICE_STATUS_PAID) {
        items.push(paid)
    } else if (status === INVOICE_STATUS_REPLACED) {
        items.push(replaced)
    } else if (status === INVOICE_STATUS_CANCELLED) {
        items.push(cancelled)
    } else {
        items.push(created)
    }

    return items
}

export {INVOICE_STATUS_CREATED, getStatusMenuItems}

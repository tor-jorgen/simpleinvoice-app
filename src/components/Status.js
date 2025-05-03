export const INVOICE_STATUS_CREATED = 'CREATED'

let created = {value: INVOICE_STATUS_CREATED, labelId: 'invoice.status.unpaid', labelDefault: 'Created'}
let delivered = {value: 'DELIVERED', labelId: 'invoice.status.delivered', labelDefault: 'Delivered'}
let paid = {value: 'PAID', labelId: 'invoice.status.paid', labelDefault: 'Paid'}
let replaced = {value: 'REPLACED', labelId: 'invoice.status.replaced', labelDefault: 'Replaced'}
let cancelled = {value: 'CANCELLED', labelId: 'invoice.status.cancelled', labelDefault: 'Cancelled'}

export const getAllStatusMenuItems = () => {
    return [
        created,
        delivered,
        paid,
        replaced,
        cancelled
    ]
}
export const getStatusMenuItems = (status, id) => {
    let items = []
    if (!id) {
        // New invoice
        items.push(created)
    } else if (status === INVOICE_STATUS_CREATED) {
        items.push(created, delivered, cancelled)
    } else if (status === 'DELIVERED') {
        items.push(delivered, cancelled, paid)
    } else if (status === 'PAID') {
        items.push(paid)
    } else if (status === 'REPLACED') {
        items.push(replaced)
    } else if (status === 'CANCELLED') {
        items.push(cancelled)
    } else {
        items.push(created)
    }

    return items
}

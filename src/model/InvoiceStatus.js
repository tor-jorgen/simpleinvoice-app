const InvoiceStatus = Object.freeze({
    CREATED: 'CREATED',
    DELIVERED: 'DELIVERED',
    PAID: 'PAID',
    REPLACED: 'REPLACED',
    CANCELLED: 'CANCELLED',
});

let created = {value: InvoiceStatus.CREATED, labelKey: 'invoice_status.CREATED'}
let delivered = {value: InvoiceStatus.DELIVERED, labelKey: 'invoice_status.DELIVERED'}
let paid = {value: InvoiceStatus.PAID, labelKey: 'invoice_status.PAID'}
let replaced = {value: InvoiceStatus.REPLACED, labelKey: 'invoice_status.REPLACED'}
let cancelled = {value: InvoiceStatus.CANCELLED, labelKey: 'invoice_status.CANCELLED'}

const getStatusesFromCurrentStatus = (status, id) => {
    let items = []
    if (!id) {
        // New invoice
        items.push(created)
    } else if (status === InvoiceStatus.CREATED) {
        items.push(created, delivered, cancelled)
    } else if (status === InvoiceStatus.DELIVERED) {
        items.push(delivered, cancelled, paid)
    } else if (status === InvoiceStatus.PAID) {
        items.push(paid)
    } else if (status === InvoiceStatus.REPLACED) {
        items.push(replaced)
    } else if (status === InvoiceStatus.CANCELLED) {
        items.push(cancelled)
    } else {
        items.push(created)
    }

    return items
}

const getInvoiceStatusLabelKey = (status) => {
    return `invoice_status.${status}`
}

export default InvoiceStatus;
export {getStatusesFromCurrentStatus, getInvoiceStatusLabelKey}

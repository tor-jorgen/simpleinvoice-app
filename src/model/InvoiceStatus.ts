import Selectable from './Selectable.ts';

const InvoiceStatus = {
  CREATED: {
    value: 'CREATED',
    labelKey: 'invoice_status.CREATED',
  },
  DELIVERED: {
    value: 'DELIVERED',
    labelKey: 'invoice_status.DELIVERED',
  },
  PAID: {
    value: 'PAID',
    labelKey: 'invoice_status.PAID',
  },
  REPLACED: {
    value: 'REPLACED',
    labelKey: 'invoice_status.REPLACED',
  },
  CANCELLED: {
    value: 'CANCELLED',
    labelKey: 'invoice_status.CANCELLED',
  },
  INVALID: {
    value: 'INVALID',
    labelKey: 'invoice_status.INVALID',
  },
} as const satisfies Record<string, Selectable>;

type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];

const getInvoiceStatuses = (): InvoiceStatus[] => {
  return Object.values(InvoiceStatus);
};

const getInvoiceStatusesFromCurrentStatus = (status: InvoiceStatus | undefined, id?: string | number) => {
  const items = [];

  if (!id) {
    // New invoice
    items.push(InvoiceStatus.CREATED);
    return items;
  }

  switch (status) {
    case InvoiceStatus.CREATED:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.CREATED, InvoiceStatus.DELIVERED, InvoiceStatus.CANCELLED);
      break;
    case InvoiceStatus.DELIVERED:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.DELIVERED, InvoiceStatus.CANCELLED, InvoiceStatus.PAID);
      break;
    case InvoiceStatus.PAID:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.PAID);
      break;
    case InvoiceStatus.REPLACED:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.REPLACED);
      break;
    case InvoiceStatus.CANCELLED:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.CANCELLED);
      break;
    case InvoiceStatus.INVALID:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.INVALID);
      break;
    default:
      items.push(InvoiceStatus.INVALID, InvoiceStatus.CREATED);
  }

  return items;
};

export default InvoiceStatus;
export { getInvoiceStatuses, getInvoiceStatusesFromCurrentStatus };

import { fetchInvoiceDocument } from '../../api/invoice/invoice.ts';

const fetchPdfDocument = async (id: string, onError: () => void) => {
  if (!id) {
    onError();
    return null;
  }

  const result = await fetchInvoiceDocument(id);
  if (result.ok) {
    return result.item;
  } else {
    onError();
    return null;
  }
};
export { fetchPdfDocument };

import {API_BASE_URL} from "../components/Const";

const generateInvoices = async (invoice) => {
    let result = {
        ok: true,
        status: 0,
        statusText: '',
        invoiceIds: [],
        errorText: '',
    };
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: JSON.stringify(invoice),
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            result.invoiceIds = json.invoice_ids;
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to generate invoices!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to generate invoices!: ', e)
        result.ok = false;
    }
    return result;
}

export {generateInvoices};

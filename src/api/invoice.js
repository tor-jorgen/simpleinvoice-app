import {API_BASE_URL} from "../components/Const";

const generateInvoices = async (invoice) => {
    const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
        },
        body: JSON.stringify(invoice),
    });
    if (response.ok) {
        return await response.json();
    } else {
        let errorText = '';
        try {
            errorText = await response.text();
        } catch (e) {
            console.error('Could not retrieve error text')
        }
        console.error('Failed to generate invoices!: ', errorText)
        throw new Error('Failed to generate invoices!')
    }
}

export {generateInvoices};

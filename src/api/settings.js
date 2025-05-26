import {API_BASE_URL} from "../components/Const";

const toSettings = (json) => {
    return {
        id: json.id,
        defaultDueDays: json.default_due_days,
        lastInvoiceNumber: json.last_invoice_number,
        defaultCurrency: json.default_currency,
        defaultEmailSubject: json.default_email_subject,
        defaultEmailText: json.default_email_text,
    };
}

async function getSettings() {
    let result = {
        ok: true,
        status: 0,
        statusText: '',
        settings: {},
        errorText: '',
    };

    try {
        const response = await fetch(`${API_BASE_URL}/settings`);
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const data = await response.json();
            if (data) {
                result.settings = toSettings(data);
            } else {
                console.error('Failed to fetch settings. Data was not as expected: ', data)
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch settings!: ', errorText)
        }
    } catch (err) {
        result.ok = false;
        result.errorText = 'Failed to fetch settings';
        console.error('Failed to fetch settings:', err);
    }
    return result;
}

export default getSettings;
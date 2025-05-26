import {API_BASE_URL} from "../components/Const";

const fromJson = (json) => {
    return {
        id: json.id,
        defaultDueDays: json.default_due_days,
        lastInvoiceNumber: json.last_invoice_number,
        defaultCurrency: json.default_currency,
        defaultEmailSubject: json.default_email_subject,
        defaultEmailText: json.default_email_text,
    };
}

const toJson = (settings) => {
    return JSON.stringify({
        default_due_days: parseInt(settings.defaultDueDays, 10),
        last_invoice_number: parseInt(settings.lastInvoiceNumber, 10),
        default_currency: settings.defaultCurrency,
        default_email_subject: settings.defaultEmailSubject,
        default_email_text: settings.defaultEmailText,
    });
}

const getSettings = async () => {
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
                result.settings = fromJson(data);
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

const updateSettings = async (settings) => {
    try {
        await fetch(`${API_BASE_URL}/settings/${settings.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: toJson(settings),
        });
        return true;
    } catch (err) {
        console.error('Could not update settings: ', err);
        return false;
    }

}

export default getSettings;
export {updateSettings};

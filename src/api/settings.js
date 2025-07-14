import {API_BASE_URL} from "./const";
import {getItems} from "./api";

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
    return getItems('settings', 'settings', null, fromJson, false, [], false);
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

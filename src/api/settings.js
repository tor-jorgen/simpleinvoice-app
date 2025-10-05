import {useEffect, useState} from "react";
import {getItems, stripEmpty, upsertItem} from "./api";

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
        default_email_subject: stripEmpty(settings.defaultEmailSubject),
        default_email_text: stripEmpty(settings.defaultEmailText),
    });
}

const getSettings = async () => {
    return getItems('settings', 'settings', null, fromJson, false, [], false);
}

const updateSettings = async (settings) => {
    return upsertItem('settings', 'settings', settings, toJson, fromJson, settings.id);
}

const useSettings = () => {
    const [state, setState] = useState(null);
    useEffect(() => {
        getSettings().then(result => {
            setState(result);
        });
    }, []);
    return state;
}

export default getSettings;
export {updateSettings, useSettings};

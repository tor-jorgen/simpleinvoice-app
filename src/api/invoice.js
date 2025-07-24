import {dateToString, parseDate} from "../utils/dateUtils";
import {fromLocalizedNumber} from "../utils/localUtils";
import API_BASE_URL, {getItems, getResultTemplate, upsertItem} from "./api";

const fromJson = (json) => {
    return {
        id: json.id,
        invoice_number: json.invoice_number !== undefined && json.invoice_number !== null ? json.invoice_number : 0,
        status: json.status,
        generatedTime: parseDate(json.generated_date),
        dueDate: parseDate(json.due_date),
        finalizedDate: parseDate(json.finalized_date),
        household: {
            id: json.household.id,
            name: json.household.name,
            address: json.household.address,
            address2: json.household.address2,
            zip_code: json.household.zip_code,
            city: json.household.city,
            country: json.household.country,
            persons: json.household.persons.map(person => ({
                id: person.id,
                first_name: person.first_name,
                last_name: person.last_name,
                email_address: person.email_address,
                phone_number: person.phone_number
            }))
        },
        invoice_file_path: json.invoice_file_path,
        totalPrice: json.total_price,
        currency: json.currency,
        lines: Array.isArray(json.invoice_lines)
            ? json.invoice_lines.map(line => ({
                id: line.id,
                product: {
                    id: line.product?.id ?? '',
                    code: line.product?.code ?? '',
                    name: line.product?.name ?? '',
                    price: line.product?.price ?? 0,
                    currency: line.product?.currency ?? ''
                },
                quantity: line.quantity,
                totalPrice: line.total_price,
                currency: line.currency
            }))
            : [],
        tags: Array.isArray(json.tags)
            ? json.tags.map(tag => ({
                id: tag.id,
                name: tag.name
            }))
            : []
    };
}

const toJson = (invoice) => {
    return JSON.stringify({
        status: invoice.status,
        generated_date: invoice.generatedTime instanceof Date ? invoice.generatedTime.toISOString() : invoice.generatedTime,
        due_date: invoice.dueDate instanceof Date ? invoice.dueDate.toISOString() : invoice.dueDate,
        finalized_date: dateToString(invoice.finalizedDate),
        household_id: invoice.householdId,
        price: fromLocalizedNumber(invoice.totalPrice),
        tax: 0.0,
        total_price: fromLocalizedNumber(invoice.totalPrice),
        currency: invoice.currency || 'NOK',
        invoice_lines: (invoice.lines || []).map((line, index) => ({
            id: line.id || null,
            line_number: index + 1,
            product_id: line.productId,
            quantity: parseInt(line.quantity, 10),
            price: fromLocalizedNumber(line.totalPrice),
            tax: 0.0,
            total_price: fromLocalizedNumber(line.totalPrice),
            currency: line.currency || 'NOK'
        })),
        tags: invoice.tags,
    });
}

const getInvoices = async (activeOnly = false, openOnly = false, ids = []) => {
    return getItems('invoices', 'invoices', 'invoices', fromJson, activeOnly, ids);
}

const upsertInvoice = async (invoice, id) => {
    return upsertItem('invoices', 'invoices', invoice, toJson, fromJson, id)
}

const generateInvoices = async (invoiceData, email) => {
    const json = {
        due_date: invoiceData.dueDate.toISOString(),
        price: invoiceData.invoiceLines.reduce((acc, line) => acc + line.totalPrice, 0),
        tax: 0.0,
        total_price: invoiceData.invoiceLines.reduce((acc, line) => acc + line.totalPrice, 0),
        currency: 'NOK',
        invoice_lines: invoiceData.invoiceLines.map((line, index) => ({
            line_number: index + 1,
            product_id: line.productId,
            quantity: line.quantity,
            price: line.totalPrice,
            tax: 0.0,
            total_price: line.totalPrice,
            currency: 'NOK'
        })),
        household_ids: invoiceData.householdIds,
        tags: invoiceData.tags,
        email: invoiceData.sendEmail ? {
            subject: email.subject,
            text: email.text,
        } : null
    };

    const result = getResultTemplate();
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: JSON.stringify(json),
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

const fetchInvoiceDocument = async (id) => {
    const result = getResultTemplate();
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${id}/document`, {
            method: 'GET',
            headers: {
                'Accept': 'application/pdf'
            }
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const blob = await response.blob();
            result.item = URL.createObjectURL(blob);
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch document for invoice with id: ', id, ', response: ', response)
        }
    } catch (error) {
        console.error('Failed to fetch document for invoice with id: ', id, ', error: ', error)
        result.ok = false;
    }
    return result;
}

export {getInvoices, upsertInvoice, generateInvoices, fetchInvoiceDocument};

import {API_BASE_URL} from "../components/Const";
import {parseDate} from "../utils/dateUtils";
import {fromLocalizedNumber} from "../utils/localUtils";

const fromJson = (json) => {
    return {
        id: json.id,
        invoice_number: json.invoice_number !== undefined && json.invoice_number !== null ? json.invoice_number : 0,
        status: json.status,
        generatedTime: parseDate(json.generated_date),
        dueDate: parseDate(json.due_date),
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
        finalized_date: invoice.finalizedDate ? (invoice.finalizedDate instanceof Date ? invoice.finalizedDate.toISOString() : invoice.finalizedDate) : null,//TODO: Use function
        household_id: invoice.householdId,
        total_price: fromLocalizedNumber(invoice.totalPrice),
        currency: 'EUR',
        invoice_lines: (invoice.lines || []).map((line, index) => ({
            id: line.id || null,
            line_number: index + 1,
            product_id: line.productId,
            quantity: parseInt(line.quantity, 10),
            total_price: fromLocalizedNumber(line.totalPrice),
            currency: line.currency || 'EUR'
        })),
        tags: invoice.tags,
    });
}

const getResult = () => {
    return {
        ok: true,
        status: 0,
        statusText: '',
        item: {},
        errorText: '',
    }
};

const getInvoices = async (activeOnly = false, openOnly = false, ids = []) => {
    let queryParams = [];
    if (activeOnly) {
        queryParams.push('active_only=true')
    } else if (openOnly) {
        queryParams.push('open_only=true')
    }
    if (ids?.length > 0) {
        queryParams.push(`ids=${ids.join(',')}`);
    }
    let url = `${API_BASE_URL}/invoices`
    if (queryParams) {
        url = `${url}?${queryParams.join('&')}`
    }
    const result = getResult();
    try {
        const response = await fetch(url);
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json && Array.isArray(json.invoices)) {
                result.list = json.invoices.map(household => fromJson(household));
            } else {
                console.error('Failed to fetch invoices! Invalid format: ', json)
                result.ok = false;
                result.errorText = 'Invalid format';
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch invoices!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to fetch invoices!: ', e)
        result.ok = false;
        result.errorText = 'Failed to fetch invoices';
    }
    return result;
}

const upsertInvoice = async (invoice, id) => {
    const pathParam = id ? `/${invoice.id}` : '';
    const result = getResult();
    const method = id ? 'PUT' : 'POST';
    try {
        const response = await fetch(`${API_BASE_URL}/invoices${pathParam}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: toJson(invoice),
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json) {
                result.item = fromJson(json);
            } else {
                console.error('Failed to ', method, ' invoice!: ', response)
                result.ok = false;
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to ', method, ' invoice!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to ', method, ' invoice!: ', e)
        result.ok = false;
        result.errorText = `Failed to ${method} invoice`;
    }
    return result;
}

const generateInvoices = async (invoice) => {
    const result = getResult();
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

export {getInvoices, upsertInvoice, generateInvoices};

import {API_BASE_URL} from "./const";
import {useEffect, useState} from "react";
import {getItems, getResultTemplate, upsertItems} from "./api";

const fromJson = (json) => {
    return {
        id: json.id,
        name: json.name || '',
        inactive: json.inactive,
    };
}

const toJson = (tag) => {
    return JSON.stringify({
        name: stripEmpty(tag.name),
        inactive: tag.inactive,
    });
}

const stripEmpty = (str) => (str && str.trim() !== '' ? str : null);

const getTags = async (activeOnly = false, ids = []) => {
    return getItems('tags', 'tags', 'tags', fromJson, activeOnly, ids);
}

const upsertTag = async (tag, id) => {
    return upsertItems('tags', 'tags', tag, toJson, fromJson, id)
}

const deleteTag = async (id) => {
    const result = getResultTemplate();
    try {
        const response = await fetch(`${API_BASE_URL}/tags/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            }
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (!response.ok) {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to delete tag!: ', errorText)
        }
    } catch (err) {
        result.ok = false;
        result.errorText = 'Failed to delete tag';
        console.error('Failed to delete tag')
    }
    return result;
};

const useTags = (activeOnly) => {
    const [state, setState] = useState(null);
    useEffect(() => {
        getTags(activeOnly).then(result => {
            setState(result);
        });
    }, [activeOnly]);
    return state;
}

export default useTags;
export {getTags, upsertTag, deleteTag};

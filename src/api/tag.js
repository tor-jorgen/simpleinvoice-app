import {useEffect, useState} from "react";
import {deleteItem, getItems, upsertItems} from "./api";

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
    return deleteItem('tags', 'tags', id);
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

import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Grid,
    Paper,
    Switch,
    TextField,
    Typography
} from '@mui/material';
import {useTranslation} from 'react-i18next';
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {handleAddToStateArray, handleUpdate, upsertArray} from "../utils/stateUtils";
import {deleteTag, getTags, upsertTag} from "../api/tag";
import {focusItem} from "../utils/domUtil";
import {replaceArguments} from "../utils/textUtils";

const columns = [
    // {
    //     id: 'checkbox',
    //     type: CellType.CHECKBOX,
    //     disablePadding: false,
    //     label: '',
    //     align: Align.NONE,
    //     filterable: false,
    // },
    {
        id: 'name',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'tags.table.name',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'active',
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'tags.table.active',
        align: Align.LEFT,
        filterable: true,
        tooltips: {on: 'tags.table.active_tooltip', off: 'tags.table.inactive_tooltip'},
    },
    {
        id: 'actions',
        type: CellType.ACTIONS,
        disablePadding: false,
        label: 'tags.table.actions',
        align: Align.LEFT,
        filterable: false,
    },
];

const initialFormState = {
    id: null,
    name: '',
    inactive: false,
};

const initialDeleteDialog = {open: false, id: null, name: null}

const NO_OF_ROWS_PER_PAGE = 'tags.noOfRowsPerPage';

function Tags() {
    const {t} = useTranslation();
    const [tags, setTags] = useState([]);
    const [formData, setFormData] = useState(initialFormState);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [tagsLoadError, setTagsLoadError] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(initialDeleteDialog);
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});
    const [selectedItems, setSelectedItems] = useState([]);
    const [disabledRow, setDisabledRow] = useState(null);
    const [submitError, setSubmitError] = useState('');

    const nameInputRef = useRef(null)
    const [shouldFocusName, setShouldFocusName] = useState(true);

    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

    useEffect(() => {
        getTags(false, selectedItems).then(result => {
            result.ok ? setTags(result.list) : setTagsLoadError(true);
        })
    }, []);

    useEffect(() => {
        if (shouldFocusName) {
            focusItem(nameInputRef);
            setShouldFocusName(false);
        }
    }, [shouldFocusName]);

    const toTagList = () => {
        return tags ? tags.map(tag => {
            return {
                id: tag.id,
                name: tag.name,
                inactive: tag.inactive,
                actions: {
                    edit: true,
                    delete: true,
                    doc: false
                }
            };
        }) : [];
    }

    const handleTagChange = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.value)
    };

    const handleInactiveToggle = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.checked)
    }

    const validate = () => {
        const newErrors = {};
        if (!formData.name) newErrors.name = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (tag, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertTag(tag, id);
            if (!response.ok) {
                // TODO: Show dialog er error above button
                setSubmitError(id ? t('tags.error.update') : t('tags.error.register'));
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new household was saved and the households to show were restricted initially, so add to the restricted list
                handleAddToStateArray(setSelectedItems, response.item.id);
            }

            if (id) {
                // Handle updated tag
                // setHouseholds(households.map(household => household.id === editingId ? response.item : household));
                setEditingId(null);
            } else {
                // Handle new tag
                // setHouseholds([...households, response.item]);
            }
            upsertArray(setTags, response.item);
            if (cleanup) {
                setFormData(initialFormState);
                setShouldFocusName(true);
            }
        } catch (err) {
            if (!submitError) setSubmitError(t('common.error.server_unavailable'));
        } finally {
            setDisabledRow(null);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        if (!validate()) return;
        await upsert(formData, editingId, true);
    };

    const handleEdit = (id) => {
        const household = tags.find(i => i.id === id);
        setFormData(household);
        setEditingId(id);
        setShouldFocusName(true);
    };

    const handleClear = () => {
        setFormData(initialFormState);
        setEditingId(null);
        setErrors({});
        setShouldFocusName(true);
    };

    const handleListActiveToggle = (id) => {
        const tag = tags.find(i => i.id === id);
        const updated = {...tag, inactive: !tag.inactive};
        // Cleanup if we updated the one we are editing
        upsert(updated, id, editingId === id);
    }

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        const response = await deleteTag(deleteDialog.id);
        if (response.ok) {
            setTags(tags.filter((tag) => tag.id !== deleteDialog.id));
            setFormData(initialFormState);
            setEditingId(null);
            setShouldFocusName(true);
        } else {
            setErrorDialog({open: true, message: 'Failed to delete tag.'});
        }
        closeDeleteDialog();
    };

    const openDeleteDialog = (id, name) => {
        setDeleteDialog({open: true, id, name});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog(initialDeleteDialog);
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, message: ''});
    };

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('tags.title')}</Typography>
                    {tagsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.error.server_unavailable')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mb: 2}}>
                <Paper sx={{
                    p: 4, mx: 'auto', mt: 2,
                    opacity: tagsLoadError ? 0.5 : 1,
                    pointerEvents: tagsLoadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" sx={{mb: 4}}
                                gutterBottom>{editingId !== null ? t('tags.edit') : t('tags.register')}</Typography>
                    {/*{submitError && (*/}
                    {/*    <Typography color="error" sx={{mb: 2}}>*/}
                    {/*        {submitError}*/}
                    {/*    </Typography>*/}
                    {/*)}*/}
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    name="name"
                                    label={<span>{t('tags.form.name')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    value={formData.name}
                                    onChange={handleTagChange}
                                    fullWidth
                                    error={!!errors.name}
                                    helperText={!!errors.name ? t('common.required') : ''}
                                    disabled={tagsLoadError}
                                    inputRef={nameInputRef}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={!!formData.inactive}
                                            onChange={handleInactiveToggle}
                                            color="primary"
                                            disabled={tagsLoadError}
                                        />
                                    }
                                    label={t('tags.form.inactive')}
                                    sx={{ml: 2, flexShrink: 0}}
                                />
                            </Grid>
                        </Grid>
                        <Grid mt={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                type="submit"
                                sx={{mr: 2}}
                                disabled={tagsLoadError}
                            >
                                {editingId !== null ? t('tags.form.update') : t('tags.form.create')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                onClick={handleClear}
                                disabled={tagsLoadError}
                            >
                                {t('buttons.clear')}
                            </Button>
                        </Grid>
                    </form>
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mt: 2}}>
                <EnhancedTable header={t('tags.table.header.title')}
                               columns={columns}
                               rows={toTagList()}
                               shouldFilterActive={true}
                               activeColumnNane={'inactive'}
                               initialOrderBy={'name'}
                               initialOrder={Order.DESCENDING}
                               isDisabled={tagsLoadError}
                               disabledRow={disabledRow}
                               isRowSelectable={false}
                               canEdit={(_) => {
                                   return true;
                               }}
                               onEdit={handleEdit}
                               canDelete={(id) => {
                                   return true;
                               }}
                               onDelete={openDeleteDialog}
                               canShowDoc={(id) => {
                                   return false;
                               }}
                               onShowDoc={(id) => {
                               }}
                               onActivateToggle={handleListActiveToggle}
                               onSelected={(id) => {
                               }}
                               defaultRowPerPage={noOfRosPerPage}
                               onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                />
            </Box>

            <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
                <DialogTitle>{t('tags.delete.title')}</DialogTitle>
                <DialogContent>{replaceArguments(t('tags.delete.message'), [deleteDialog.name])}</DialogContent>
                <DialogActions>
                    <Button onClick={closeDeleteDialog} color="primary" disabled={tagsLoadError}>
                        {t('buttons.cancel')}
                    </Button>
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={tagsLoadError}>
                        {t('buttons.delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={errorDialog.open} onClose={() => closeErrorDialog()}>
                <DialogTitle>{t('tags.error.title')}</DialogTitle>
                <DialogContent>{errorDialog.message}</DialogContent>
                <DialogActions>
                    <Button onClick={() => closeErrorDialog()} color="primary"
                            autoFocus>{t('buttons.ok')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    )
}

export default Tags;

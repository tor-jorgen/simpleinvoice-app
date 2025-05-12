import React, {useEffect, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    TextField,
    Typography,
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";
import TagControl, {tagsToAdd} from "./TagControl";

function Maintenance() {
    const {t} = useTranslation();
    const navigate = useNavigate();

    const [importing, setImporting] = useState(false);
    const [linesToSkip, setLinesToSkip] = useState(0);
    const [importFile, setImportFile] = useState(null);
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});
    const [selectedTags, setSelectedTags] = useState([]);

    const [tags, setTags] = useState([]);
    useEffect(() => {
        fetch(`${API_BASE_URL}/tags?active_only=true`)
            .then(res => res.json())
            .then(data => {
                if (data && Array.isArray(data.tags)) {
                    setTags(data.tags);
                } else {
                    setTags([]);
                }
            })
            .catch(() => setTags([]));
    }, []);

    const handleLinesToSkipChange = (value) => {
        setLinesToSkip(value);
    };

    const handleFileChange = (event) => {
        setImportFile(event.target.files[0]);
    };

    const handle_import_household = (event) => {
        if (importFile) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const content = e.target.result;
                console.log("1");
                await import_households(content).then(r => console.log("Import result: ", r));
                console.log("2");
            };
            reader.readAsText(importFile);
        }
    };

    const import_households = async (households) => {
        setImporting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/households/import`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
                body: JSON.stringify({lines_to_skip: linesToSkip, tags: selectedTags, households: households}),
            });
            if (!response.ok) {
                let errorText = '';
                try {
                    errorText = await response.text();
                    console.log('Failed to import users:', errorText);
                } catch (e) {
                    // Try to get the error message if possible
                }
                setErrorDialog({open: true, message: t('maintenance.import_error', 'Failed to import users')});
            } else {
                const households = await response.json();
                let ids = households.household_ids
                console.log('Response: ', ids)
                // Display the imported households
                navigate('/households', {state: {ids}});
            }
            console.log('3');
            // navigate('/');
        } catch (err) {
            setErrorDialog(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
        }
        setImporting(false);
    };

    const handleTagsChanged = (event) => {
        const toAdd = tagsToAdd(event);
        setSelectedTags(toAdd);
    };

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 2}}>
                {/* Hidden ID field */}
                <Box sx={{mb: 2}}>
                    <Typography variant="h4" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.import_households', 'Import Households')}
                    </Typography>
                    <Typography variant="body2" gutterBottom sx={{mb: 4}}>
                        {t('maintenance.import_households_help', 'Import Households from a CSV file').split('\n').map((line, index) => (
                            <React.Fragment key={index}>
                                {line}
                                <br/>
                            </React.Fragment>
                        ))}
                    </Typography>
                </Box>
                <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                    {t('maintenance.tags', 'Tags')}
                </Typography>
                <Box sx={{mb: 2}}>
                    <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.tags_help', 'Tag(s) to add to the imported households.')}
                    </Typography>
                </Box>
                <TagControl sx={{minWidth: 374}} label={t('households.form.tags', 'Tags')}
                            selectedTags={selectedTags} onChange={handleTagsChanged} tags={tags}/>

                <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                    {t('maintenance.lines_to_skip', 'Lines to skip')}
                </Typography>
                <Box sx={{mb: 2}}>
                    <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.lines_to_skip_help', 'Lines to skip at the top of the file')}
                    </Typography>
                </Box>
                <TextField
                    name="quantity"
                    label={t('maintenance.lines_to_skip', 'Lines to skip')}
                    value={linesToSkip}
                    onChange={e => handleLinesToSkipChange(e.target.value.replace(/[^0-9]/g, ''))}
                    type="number"
                    sx={{flexGrow: 1}}
                    disabled={importing}
                />

                <Typography variant="h5" gutterBottom sx={{mt: 2}}>
                    {t('maintenance.file_to_import', 'File to import')}
                </Typography>
                <Box sx={{mb: 2}}>
                    <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.file_to_import_help', 'Note that this will create duplicates if the household already exists.')}
                    </Typography>
                </Box>
                <Box sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2, mt: 1}}>
                    <input type="file" id="fileInput" style={{display: 'none'}} onChange={handleFileChange}/>
                    <Button sx={{flexGrow: 0}} variant="contained" color="primary"
                            onClick={() => document.getElementById('fileInput').click()} disabled={importing}>
                        {t('maintenance.select_household_button', 'Select file')}
                    </Button>
                    <TextField sx={{flexGrow: 3}}
                               name="household_file"
                        // label={t('maintenance.select_household_button', 'Select Household file')}
                               value={importFile ? importFile.name : t('maintenance.no_file_selected', 'No file selected')}
                        // fullWidth
                               margin="normal"
                               disabled
                    />
                </Box>
                <Box sx={{display: 'flex', justifyContent: 'flex-start', gap: 2, mt: 3}}>
                    <Button variant="contained" color="primary"
                            onClick={handle_import_household} disabled={importing || !importFile}>
                        {t('maintenance.import_households_button', 'Import')}
                    </Button>
                </Box>
            </Paper>

            <Dialog open={errorDialog.open} onClose={() => setErrorDialog({open: false, message: ''})}>
                <DialogTitle>{t('maintenance.error.title', 'Error')}</DialogTitle>
                <DialogContent>{errorDialog.message}</DialogContent>
                <DialogActions>
                    <Button onClick={() => setErrorDialog({open: false, message: ''})} color="primary"
                            autoFocus>{t('buttons.ok', 'OK')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default Maintenance

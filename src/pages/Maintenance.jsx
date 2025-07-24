import React, {useState} from 'react';
import {Box, Button, Container, Paper, TextField, Typography,} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import TagControl from "../components/TagControl";
import ErrorDialog from "../components/ErrorDialog";
import {importHouseholds} from "../api/household";
import SpinnerButton from "../components/SpinnerButton";

function Maintenance() {
    const {t} = useTranslation();
    const navigate = useNavigate();

    const [importing, setImporting] = useState(false);
    const [linesToSkip, setLinesToSkip] = useState(0);
    const [importFile, setImportFile] = useState(null);
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: ''});
    const [selectedTags, setSelectedTags] = useState([]);

    const handleLinesToSkipChange = (value) => {
        setLinesToSkip(value);
    };

    const handleFileChange = (event) => {
        setImportFile(event.target.files[0]);
    };

    const handleSubmit = (e) => {
         e.preventDefault();
        const reader = new FileReader();
        reader.onload = async (e) => {
            const content = e.target.result;
            setImporting(true);
            const response = await importHouseholds(content, linesToSkip, selectedTags);
            if (response.ok) {
                // Display the imported households
                navigate('/households', {state: {ids: response.list}});
            } else {
                setErrorDialog({open: true, messageKey: 'maintenance.error.import_household'});
            }
            setImporting(false);
        };
        reader.readAsText(importFile);
    };

    const handleTagsChanged = (event) => {
        setSelectedTags(event.target.value);
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: ''})
    }

    return (
        <Container maxWidth="md">
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.import_households')}
                    </Typography>
                    <Typography variant="body2">
                        {t('maintenance.import_households_help').split('\n').map((line, index) => (
                            <React.Fragment key={index}>
                                {line}
                                <br/>
                            </React.Fragment>
                        ))}
                    </Typography>
                </Paper>
            </Box>
            <Box>
                <Paper sx={{
                    p: 4,
                    mx: 'auto',
                    mt: 2,
                    opacity: importing ? 0.5 : 1,
                    pointerEvents: importing ? 'none' : 'auto'
                }}>

                    <form onSubmit={handleSubmit}>
                        <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                            {t('maintenance.tags')}
                        </Typography>
                        <Box sx={{mb: 2}}>
                            <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                                {t('maintenance.tags_help')}
                            </Typography>
                        </Box>
                        <TagControl sx={{minWidth: 374}} label={t('maintenance.tags')}
                                    selectedTags={selectedTags} onChange={handleTagsChanged}/>

                        <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                            {t('maintenance.lines_to_skip')}
                        </Typography>
                        <Box sx={{mb: 2}}>
                            <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                                {t('maintenance.lines_to_skip_help')}
                            </Typography>
                        </Box>
                        <TextField
                            name="quantity"
                            label={t('maintenance.lines_to_skip')}
                            value={linesToSkip}
                            onChange={e => handleLinesToSkipChange(e.target.value.replace(/[^0-9]/g, ''))}
                            type="number"
                            sx={{flexGrow: 1}}
                            disabled={importing}
                        />

                        <Typography variant="h5" gutterBottom sx={{mt: 2}}>
                            {t('maintenance.file_to_import')}
                        </Typography>
                        <Box sx={{mb: 2}}>
                            <Typography variant="body2" gutterBottom sx={{mb: 2}}>
                                {t('maintenance.file_to_import_help')}
                            </Typography>
                        </Box>
                        <Box sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2, mt: 1}}>
                            <input type="file" id="fileInput" style={{display: 'none'}} onChange={handleFileChange}/>
                            <Button sx={{flexGrow: 0}} variant="contained" color="primary"
                                    onClick={() => document.getElementById('fileInput').click()} disabled={importing}>
                                {t('maintenance.select_household_button')}
                            </Button>
                            <TextField sx={{flexGrow: 3}}
                                       name="household_file"
                                       value={importFile ? importFile.name : t('maintenance.error.no_file_selected')}
                                       margin="normal"
                                       disabled
                            />
                        </Box>
                        <Box sx={{display: 'flex', justifyContent: 'flex-start', gap: 2, mt: 3}}>
                            <SpinnerButton name={t('maintenance.import_households_button')} busy={importing}
                                           disabled={importing || !importFile}/>
                        </Box>
                    </form>
                </Paper>
            </Box>
            <ErrorDialog errorKey={errorDialog.messageKey}
                         openDialog={errorDialog.open}
                         onClose={closeErrorDialog}/>
        </Container>
    );
}

export default Maintenance

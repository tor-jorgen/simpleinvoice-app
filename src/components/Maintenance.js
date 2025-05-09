import React, {useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Typography,
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";

function Maintenance() {
    const {t} = useTranslation();
    const navigate = useNavigate();

    const [importing, setImporting] = useState(false);
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const content = e.target.result;
                console.log("1");
                await import_users(content).then(r => console.log("Import result: ", r));
                console.log("2");
                // console.log(content);
            };
            reader.readAsText(file);
        }
    };

    const import_users = async (users) => {
        setImporting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/households/import`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/text',
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
                body: users,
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

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            {/*<Box sx={{maxWidth: 800, mx: 'auto', mt: 4, mb: 2}}>*/}
            {/*    <Paper sx={{p: 3}}>*/}
            {/*        <Typography variant="h4" gutterBottom>{t('maintenance.title', 'Settings')}</Typography>*/}
            {/*        {!isServerSettings && (*/}
            {/*            <Typography color="error" sx={{mb: 0}}>*/}
            {/*                {t('server_unavailable', 'Server unavailable. Please try again later.')}*/}
            {/*            </Typography>*/}
            {/*        )}*/}
            {/*    </Paper>*/}
            {/*</Box>*/}

            <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 2}}>
                {/* Hidden ID field */}
                <Box sx={{mb: 4}}>
                    <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                        {t('maintenance.import_users', 'Import Users')}
                    </Typography>
                    <Typography variant="h6" gutterBottom sx={{mb: 4}}>
                        {t('maintenance.import_users_help', 'Import Users')}
                    </Typography>
                </Box>
                <input type="file" id="fileInput" style={{display: 'none'}} onChange={handleFileChange}/>
                <Button variant="contained" color="primary"
                        onClick={() => document.getElementById('fileInput').click()} disabled={importing}>
                    {t('maintenance.import_users_button', 'Import Users')}
                </Button> variant="contained"
            </Paper>

            <Dialog open={errorDialog.open} onClose={() => setErrorDialog({open: false, message: ''})}>
                <DialogTitle>{t('maintenance.error.title', 'Error')}</DialogTitle>
                <DialogContent>{errorDialog.message}</DialogContent>
                <DialogActions>
                    <Button onClick={() => setErrorDialog({open: false, message: ''})} color="primary"
                            autoFocus>{t('common.ok', 'OK')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default Maintenance

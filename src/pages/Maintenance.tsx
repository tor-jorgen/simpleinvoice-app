import React, { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Box, Button, Container, Grid, Paper, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TagControl from '../components/TagControl.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import { importHouseholds } from '../api/household/household.ts';
import SpinnerButton from '../components/SpinnerButton.tsx';
import DialogDef from '../model/DialogDef.ts';
import Tag from '../model/Tag.ts';
import IntegerField from '../components/IntegerField.tsx';
import { ComponentType } from '../components/ComponentType.ts';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';

function Maintenance() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [importing, setImporting] = useState<boolean>(false);
  const [linesToSkip, setLinesToSkip] = useState<number>(0);
  const [importFile, setImportFile] = useState<File | null>(null);
  const initialErrorDialogState = { open: false, messageKey: '' };
  const [errorDialog, setErrorDialog] = useState<DialogDef>(initialErrorDialogState);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  const file = useRef<HTMLInputElement>(null);

  const handleLinesToSkipChange = (_type: ComponentType, _name: string, value: number) => {
    setLinesToSkip(value);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target?.files && event.target.files.length > 0) {
      setImportFile(event.target.files[0] || null);
    }
  };

  const handleHouseholdSelected = () => {
    if (file.current) {
      file.current.click();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      setImporting(true);
      const response = await importHouseholds(content, linesToSkip, selectedTags);
      if (response.ok) {
        // Display the imported households
        navigate('/households', { state: { ids: response.list } });
      } else {
        setErrorDialog({ open: true, messageKey: 'maintenance.error.import_household' });
      }
      setImporting(false);
    };
    reader.readAsText(importFile as File);
  };

  const handleTagsChanged = (_type: ComponentType, _name: string, value: Tag[]) => {
    setSelectedTags(value);
  };

  const closeErrorDialog = () => {
    setErrorDialog(initialErrorDialogState);
  };

  return (
    <Container maxWidth="md">
      <PointerEventsCapturer captureEvents={importing} />
      <Box sx={{ mx: 'auto', mt: 2, mb: 2 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom sx={{ mb: 2 }}>
            {t('maintenance.import_households')}
          </Typography>
          <Typography variant="body2">
            {t('maintenance.import_households_help')
              .split('\n')
              .map((line, index) => (
                <React.Fragment key={index}>
                  {line}
                  <br />
                </React.Fragment>
              ))}
          </Typography>
        </Paper>
      </Box>
      <OpaqueBox isOpaque={importing}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 20, sm: 10 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
                {t('maintenance.tags')}
              </Typography>
              <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
                {t('maintenance.tags_help')}
              </Typography>
              <TagControl
                sx={{ minWidth: 374 }}
                label={t('maintenance.tags')}
                selectedTags={selectedTags}
                onChange={handleTagsChanged}
              />
            </Grid>
            <Grid size={{ xs: 20, sm: 10 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 2, mt: 2 }}>
                {t('maintenance.lines_to_skip')}
              </Typography>
              <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
                {t('maintenance.lines_to_skip_help')}
              </Typography>
              <IntegerField
                name="quantity"
                labelKey={'maintenance.lines_to_skip'}
                required
                value={linesToSkip}
                _minValue={1}
                maxLength={6}
                onChange={handleLinesToSkipChange}
              />
            </Grid>
            <Grid container spacing={2}>
              <Grid>
                <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
                  {t('maintenance.file_to_import')}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {t('maintenance.file_to_import_help')}
                </Typography>
                <input type="file" id="fileInput" ref={file} style={{ display: 'none' }} onChange={handleFileChange} />
              </Grid>
              <Grid container alignItems="center" spacing={2} sx={{ width: '100%' }}>
                <Grid>
                  <Button variant="contained" color="primary" onClick={handleHouseholdSelected} disabled={importing}>
                    {t('maintenance.select_household_button')}
                  </Button>
                </Grid>
                <Grid size={{ xs: 16, sm: 8 }}>
                  <TextField
                    name="household_file"
                    value={importFile?.name ?? t('maintenance.error.no_file_selected')}
                    margin="normal"
                    disabled
                    fullWidth
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid>
              <SpinnerButton
                name={t('maintenance.import_households_button')}
                busy={importing}
                disabled={importing || !importFile}
              />
            </Grid>
          </Grid>
        </form>
      </OpaqueBox>

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />
    </Container>
  );
}

export default Maintenance;

import React, { ChangeEvent, SubmitEvent, use, useRef, useState } from 'react';
import { Button, Container, Grid, TextField, Typography } from '@mui/material';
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
import SettingsContext from '../store/SettingsContext.tsx';
import Header from '../components/Header.tsx';
import CollapsibleTextField from '../components/CollapsibleTextField.tsx';

function Maintenance() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { loading, loadError } = use(SettingsContext);

  const [importing, setImporting] = useState<boolean>(false);
  const [linesToSkip, setLinesToSkip] = useState<number>(0);
  const [importFile, setImportFile] = useState<File | null>(null);
  const initialErrorDialogState = { open: false, messageKey: '' };
  const [errorDialog, setErrorDialog] = useState<DialogDef>(initialErrorDialogState);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [comment, setComment] = useState<string>('');
  const [commentExpanded, setCommentExpanded] = useState(false);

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

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = await (importFile as File).text();
    setImporting(true);
    const response = await importHouseholds(content, linesToSkip, selectedTags, comment);
    if (response.ok) {
      setComment('');
      setCommentExpanded(false);
      // Display the imported households
      navigate('/households', { state: { ids: response.list } });
    } else {
      setErrorDialog({ open: true, messageKey: 'maintenance.error.import_household' });
    }
    setImporting(false);
  };

  const handleTagsChanged = (_type: ComponentType, _name: string, value: Tag[]) => {
    setSelectedTags(value);
  };

  const closeErrorDialog = () => {
    setErrorDialog(initialErrorDialogState);
  };

  return (
    <Container maxWidth="md">
      <PointerEventsCapturer captureEvents={importing || loadError} />
      <Header
        isLoading={loading}
        isError={loadError}
        titleKey="maintenance.import_households"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={importing || loadError}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid>
              <Typography variant="body2">
                {t('maintenance.import_households_help')
                  .split('\n')
                  .map((line) => (
                    <React.Fragment key={line}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
              </Typography>
            </Grid>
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
              <Grid container spacing={2} sx={{ width: '100%', alignItems: 'center' }}>
                <Grid>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleHouseholdSelected}
                    disabled={importing || loadError}
                  >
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
            <Grid size={{ xs: 12 }} sx={{ mt: -2 }}>
              <CollapsibleTextField
                value={comment}
                onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                onTextChanged={setComment}
                expanded={commentExpanded}
                disabled={loadError}
                label={t('maintenance.import_comment')}
                rows={4}
              />
            </Grid>
            <Grid>
              <SpinnerButton
                label={t('maintenance.import_households_button')}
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

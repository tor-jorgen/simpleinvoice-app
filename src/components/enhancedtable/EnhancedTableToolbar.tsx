import React from 'react';
import { alpha } from '@mui/material/styles';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ErrorText from '../ErrorText.tsx';
import { Button, Grid } from '@mui/material';

interface EnhancedTableToolbarProps {
  header: string;
  error?: string | null;
  numSelected: number;
  canDeleteInHeader: boolean;
  canBulkEdit: boolean;
  bulkEditButtonLabel: string;
  onBulkEdit?: () => void;
}

function EnhancedTableToolbar({
  header,
  error = null,
  numSelected,
  canDeleteInHeader,
  canBulkEdit,
  bulkEditButtonLabel,
  onBulkEdit,
}: Readonly<EnhancedTableToolbarProps>) {
  const { t } = useTranslation();
  return (
    <Toolbar
      sx={[
        {
          pl: { sm: 2 },
          pr: { xs: 1, sm: 1 },
        },
        numSelected > 0 && {
          bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
        },
      ]}
    >
      {numSelected > 0 ? (
        <Grid container spacing={2}>
          <Grid>
            <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1" component="div">
              {numSelected} {t('enhanced_table.selected')}
            </Typography>
          </Grid>
          <Grid>
            {canBulkEdit && (
              <Button variant="outlined" color="secondary" onClick={onBulkEdit}>
                {t(bulkEditButtonLabel)}
              </Button>
            )}
          </Grid>
        </Grid>
      ) : (
        <Typography sx={{ flex: '1 1 100%' }} variant="h6" id="tableTitle" component="div">
          {header}
        </Typography>
      )}
      {error && <ErrorText text={error} sx={{ mt: 1, flex: '1 1 100%' }} />}
      {canDeleteInHeader && numSelected > 0 ? (
        <Tooltip title={t('enhanced_table.delete_tooltip')}>
          <IconButton>
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      ) : (
        <></>
      )}
    </Toolbar>
  );
}
export { EnhancedTableToolbar };

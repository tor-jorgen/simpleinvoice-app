import React, { HTMLAttributes } from 'react';
import { SxProps } from '@mui/system';
import { Theme } from '@mui/material/styles';
import { Box, CircularProgress, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ErrorText from './ErrorText.tsx';

interface HeaderProps extends HTMLAttributes<HTMLDivElement> {
  isLoading: boolean;
  isError: boolean;
  titleKey: string;
  errorKey: string;
  sx?: SxProps<Theme>;
}

const Header = ({
  isLoading,
  isError,
  titleKey,
  errorKey,
  sx = { mx: 'auto', mt: 2, mb: 2 },
  ...props
}: HeaderProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={sx} {...props}>
      <Paper>
        <Typography variant="h4" gutterBottom>
          {t(titleKey)}
        </Typography>
        {isLoading && (
          <CircularProgress
            size={48}
            sx={{
              color: 'primary.main',
              position: 'absolute',
              top: '50%',
              left: '50%',
            }}
          />
        )}
        {isError && <ErrorText text={t(errorKey)} />}
      </Paper>
    </Box>
  );
};

export default Header;

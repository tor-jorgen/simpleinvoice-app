import { Box, Button } from '@mui/material';
import Spinner from './Spinner';

interface SpinnerButtonProps {
  name: string;
  busy: boolean;
  disabled?: boolean;
}

const SpinnerButton = ({ name, busy, disabled = false }: SpinnerButtonProps) => {
  return (
    <>
      <Box sx={{ position: 'relative', display: 'inline-block' }}>
        <Button type="submit" variant="contained" color="primary" disabled={disabled}>
          {name}
          {busy && <Spinner />}
        </Button>
      </Box>
    </>
  );
};

export default SpinnerButton;

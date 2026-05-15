import { Box, Button, ButtonProps } from '@mui/material';
import Spinner from './Spinner';

interface SpinnerButtonProps extends ButtonProps {
  name: string;
  busy: boolean;
}

const SpinnerButton = ({ name, busy, disabled = false, ...props }: SpinnerButtonProps) => {
  return (
    <Box sx={{ position: 'relative', display: 'inline-block' }}>
      <Button type="submit" variant="contained" color="primary" disabled={disabled} {...props}>
        {name}
        {busy && <Spinner />}
      </Button>
    </Box>
  );
};

export default SpinnerButton;

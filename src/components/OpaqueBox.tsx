import { Box, Paper } from '@mui/material';
import { HTMLAttributes, ReactNode } from 'react';
import { SxProps } from '@mui/system';
import { Theme } from '@mui/material/styles';

interface OpaqueBoxProps extends HTMLAttributes<HTMLDivElement> {
  isOpaque?: boolean;
  opacity?: number;
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * A box that can be opaque
 * @param isOpaque if true, the box should be opaque
 * @param opacity the opacity of the box. Default is 100% (1)
 * @param children the child elements of OpaqueBox
 * @param sx Material UI sx props
 * @param props the rest of the properties
 * @constructor
 */
const OpaqueBox = ({ isOpaque = false, opacity = 1, children, sx, ...props }: OpaqueBoxProps) => {
  return (
    <Box sx={sx} {...props}>
      <Paper
        sx={{
          opacity: isOpaque ? 0.5 : opacity,
        }}
      >
        {children}
      </Paper>
    </Box>
  );
};

export default OpaqueBox;

import { Box } from '@mui/material';
import React from 'react';

interface PointerEventsCatcherProps {
  captureEvents: boolean;
}

/**
 * Adds a box on top of other components to capture all mouse events, i.e. to make the page irresponsive
 * @param catchEvents true, if mouse events should be captured
 */
const PointerEventsCapturer = ({ captureEvents = false }: PointerEventsCatcherProps) => {
  return (
    <>
      {captureEvents && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'transparent',
            pointerEvents: 'auto',
            zIndex: 1,
          }}
        />
      )}
    </>
  );
};

export default PointerEventsCapturer;

import { Switch, Tooltip } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import React from 'react';
import Spinner from './Spinner.tsx';

interface SpinnerSwitchProps {
  id: string;
  on: boolean;
  busy: boolean;
  disabled: boolean;
  tooltipOn: string;
  tooltipOff: string;
  onClick: (id: string) => void;
}

/**
 * A switch that spins while busy.
 *
 * @param id id of the object shown
 * @param on true if switch should be on
 * @param busy true if switch is busy
 * @param disabled true if component is disabled
 * @param tooltipOn tooltip while switch is on
 * @param tooltipOff tooltip while switch is off
 * @param onClick on click handler
 */
const SpinnerSwitch = ({ id, on, busy, disabled, tooltipOn, tooltipOff, onClick }: SpinnerSwitchProps) => {
  return (
    <Tooltip title={on ? tooltipOn : tooltipOff}>
      <IconButton size={'small'} disabled={disabled} onClick={() => onClick(id)}>
        <Switch checked={on} color="primary" disabled={disabled} size="small"></Switch>
        {busy && <Spinner />}
      </IconButton>
    </Tooltip>
  );
};

export default SpinnerSwitch;

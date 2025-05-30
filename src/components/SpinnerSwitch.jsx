import {CircularProgress, Switch, Tooltip} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import React from "react";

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
const SpinnerSwitch = ({id, on, busy, disabled, tooltipOn, tooltipOff, onClick}) => {
    return (
        <Tooltip title={on ? tooltipOn : tooltipOff}>
            <IconButton size={"small"} disabled={disabled} onClick={() => onClick(id)}>
                <Switch
                    checked={on}
                    color="primary"
                    disabled={disabled}
                    size="small"
                >
                </Switch>
                {busy && (
                    <CircularProgress
                        size={24}
                        sx={{
                            color: 'primary.main',
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            marginTop: '-12px',
                            marginLeft: '-12px',
                        }}
                    />
                )}
            </IconButton>
        </Tooltip>
    )
}

export default SpinnerSwitch;

import {CircularProgress, Switch, Tooltip} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import React from "react";

/**
 * A switch that spins while busy.
 *
 * @param id
 * @param active
 * @param busy
 * @param disabled
 * @param onClick
 * @returns {Element}
 * @constructor
 */
const SpinnerSwitch = ({id, active, busy, disabled, tooltipOn, tooltipOff, onClick}) => {
    return (
        <Tooltip title={active ? tooltipOn : tooltipOff}>
            <IconButton size={"small"} disabled={disabled} onClick={() => onClick(id)}>
                <Switch
                    checked={active}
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

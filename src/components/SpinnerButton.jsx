import {Box, Button, CircularProgress} from "@mui/material";

const SpinnerButton = ({name, busy, disabled}) => {
    return (
        <>
            <Box sx={{position: 'relative', display: 'inline-block'}}>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={disabled}
                >
                    {name}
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
                </Button>
            </Box>
        </>
    )
}

export default SpinnerButton;

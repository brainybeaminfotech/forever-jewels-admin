import React from 'react';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { Label12Regular } from '../typography';

interface CommonButtonProps {
    isLoading?: boolean;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    fontColor?: string;
    component?: any;
    target?: string;
    Icon?: React.ElementType;
    htmlFor?: string;
    color?: string;
    disabled?: boolean;
    children?: React.ReactNode;
    loaderColor?: string;
    sx?: any;
}

const WebButton = ({
    children,
    isLoading = false,
    startIcon,
    Icon,
    endIcon,
    disabled,
    fontColor = 'white',
    color,
    loaderColor = 'white',
    sx,
    ...rest
}: CommonButtonProps & any) => {
    const isDeleteLoading =
        isLoading &&
        (rest?.id === 'delete-button' || rest?.className?.includes('delete-button'));

    const computedLoaderColor = isDeleteLoading ? 'green' : loaderColor;
    const computedBackground = disabled || isLoading
        ? isDeleteLoading ? 'white' : '#e0e0e0'
        : undefined;

    return (
        <Button
            {...rest}
            disabled={isLoading || disabled}
            startIcon={!isLoading ? startIcon : null}
            endIcon={!isLoading ? endIcon : null}
            sx={{
                backgroundColor: computedBackground,
                pointerEvents: 'auto',
                '&:disabled': {
                    backgroundColor: computedBackground,
                },
                '&.Mui-disabled': {
                    pointerEvents: 'auto',
                    cursor: 'not-allowed',
                    backgroundColor: computedBackground,
                    '&:hover': {
                        backgroundColor: computedBackground,
                    },
                },
                ...sx,
            }}
        >
            {Icon && <Icon style={{ marginRight: 10 }} />}
            {isLoading ? (
                <CircularProgress
                    size={20}
                    color="inherit"
                    style={{ color: computedLoaderColor }}
                />
            ) : (
                <Label12Regular sx={{ color: fontColor }}>{children}</Label12Regular>
            )}
        </Button>
    );
};

export default WebButton;

import React, { useState, useRef, useEffect } from 'react';
import { Box, TextField, InputAdornment, Popper, ClickAwayListener, IconButton, Paper, Typography } from '@mui/material';
import { CalendarToday } from '@mui/icons-material';
import { DateRange, RangeKeyDict } from 'react-date-range';
import { format } from 'date-fns';
import enUS from 'date-fns/locale/en-US';

import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { InputFieldWrapper } from '../inputField/input-field-wrapper';

interface DateRangeType {
    startDate: any;
    endDate: any;
    key: string;
}

interface Props {
    range: DateRangeType;
    onChange: (range: DateRangeType) => void;
}

const CustomDateRangePickerSingle: React.FC<Props> = ({ range: initialRange, onChange }) => {
    const [open, setOpen] = useState(false);
    const [range, setRange] = useState<DateRangeType>({
        startDate: initialRange.startDate || new Date(),
        endDate: initialRange.endDate || new Date(),
        key: 'selection',
    });

    const anchorRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        onChange(range);
    }, [range, onChange]);

    const handleSelect = (ranges: RangeKeyDict) => {
        const selectedRange = ranges.selection;
        if (selectedRange) {
            setRange({
                ...range,
                startDate: selectedRange.startDate ?? undefined,
                endDate: selectedRange.endDate ?? undefined,
            });
        }
    };

    const formatRange = () => {
        const start = range.startDate ? format(range.startDate, 'dd/MM/yyyy') : '';
        const end = range.endDate ? format(range.endDate, 'dd/MM/yyyy') : '';

        return `${start} - ${end}`;
    };

    const toggleOpen = (e: React.MouseEvent) => {
        e.stopPropagation();
        setOpen((prev) => !prev);
    };

    const close = () => setOpen(false);

    return (
        <ClickAwayListener onClickAway={close}>
            <Box>
                <InputFieldWrapper label='Select date'>
                    <TextField
                        inputRef={anchorRef}
                        value={formatRange()}
                        fullWidth
                        size="small"
                        onClick={toggleOpen}
                        InputProps={{
                            readOnly: true,
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        onClick={toggleOpen}
                                        aria-label="Open date picker"
                                        tabIndex={-1}
                                        sx={{ opacity: 1 }}
                                    >
                                        <CalendarToday />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                </InputFieldWrapper>


                <Popper open={open} anchorEl={anchorRef.current} placement="bottom-start" disablePortal sx={{ opacity: 1, zIndex: 1300 }}>
                    <Paper elevation={3} sx={{ opacity: 1, backgroundColor: 'background.paper' }}>
                        <DateRange
                            editableDateInputs
                            onChange={handleSelect}
                            moveRangeOnFirstSelection={false}
                            ranges={[range]}
                            locale={enUS}
                        />
                    </Paper>
                </Popper>
            </Box>
        </ClickAwayListener>
    );
};

export default CustomDateRangePickerSingle;

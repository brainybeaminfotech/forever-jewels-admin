import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  Popper,
  ClickAwayListener,
  IconButton,
  Paper,
} from '@mui/material';
import { CalendarToday } from '@mui/icons-material';
import { Calendar } from 'react-date-range';
import { format } from 'date-fns';
import enUS from 'date-fns/locale/en-US';

import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

interface Props {
  value: Date | null;
  onChange: (date: Date | null) => void;
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}


const CustomDatePickerSingle: React.FC<Props> = ({ value, onChange, open, onOpen, onClose }) => {

  const [selectedDate, setSelectedDate] = useState<Date | null>(value);
  const anchorRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedDate(value);
  }, [value]);

  const handleSelect = (date: Date) => {
    setSelectedDate(date);
    onChange(date);
    onClose?.();
  };

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (open) {
      onClose?.();
    } else {
      onOpen?.();
    }
  };

  return (
    <Box>
      <TextField
        inputRef={anchorRef}
        value={selectedDate ? format(selectedDate, 'dd/MM/yyyy') : ''}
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
              >
                <CalendarToday />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Popper
        open={open ?? false}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        disablePortal
        sx={{ zIndex: 1300 }}
      >
        <ClickAwayListener
          onClickAway={(event) => {
            const target = event.target as HTMLElement;
            if (
              target.closest('.rdrCalendarWrapper') ||
              target.closest('.rdrMonthAndYearWrapper') ||
              target.closest('.MuiPaper-root')
            ) {
              return;
            }
            onClose?.();
          }}
        >
          <Paper elevation={3}>
            <Calendar
              date={selectedDate || new Date()}
              onChange={handleSelect}
              locale={enUS}
            />
          </Paper>
        </ClickAwayListener>
      </Popper>
    </Box>
  );
};

export default CustomDatePickerSingle;

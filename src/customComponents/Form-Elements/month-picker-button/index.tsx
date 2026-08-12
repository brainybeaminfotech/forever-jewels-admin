import React, { useState, useRef } from "react";
import { Popper, Paper } from "@mui/material";
import { DateRange } from "react-date-range";
import { enUS } from "date-fns/locale";
import { format } from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const WebButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
    ({ children, onClick, style, ...props }, ref) => (
        <button
            onClick={onClick}
            ref={ref}
            style={{
                backgroundColor: "#E8F1FF",
                color: "#072957",
                borderRadius: "8px",
                padding: "8px 16px",
                display: "flex",
                alignItems: "center",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "12px",
                boxShadow: "none",
                cursor: "pointer",
                border: "none",
                ...style,
            }}
            {...props}
        >
            {children}
        </button>
    )
);

interface DateRangePickerProps {
    startDate: Date | null;
    endDate: Date | null;
    onChange: (start: Date | null, end: Date | null) => void;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({ startDate, endDate, onChange }) => {
    const [activePicker, setActivePicker] = useState<"start" | "end" | null>(null);

    const startRef = useRef<HTMLButtonElement>(null);
    const endRef = useRef<HTMLButtonElement>(null);

    const handleDateSelect = (ranges: any) => {
        const selected = ranges.selection.startDate;

        if (activePicker === "start") {
            onChange(selected, endDate);
        } else if (activePicker === "end") {
            onChange(startDate, selected);
        }

        setActivePicker(null);
    };

    return (
        <>
            <div style={{ display: "flex", gap: "10px" }}>
                <WebButton ref={startRef} onClick={() => setActivePicker(activePicker === "start" ? null : "start")}>
                    {startDate instanceof Date ? format(startDate, "dd MMM yyyy") : "Select Start Date"}
                </WebButton>

                <WebButton ref={endRef} onClick={() => setActivePicker(activePicker === "end" ? null : "end")}>
                    {endDate instanceof Date ? format(endDate, "dd MMM yyyy") : "Select End Date"}
                </WebButton>
            </div>

            <Popper
                open={activePicker === "start"}
                anchorEl={startRef.current}
                placement="bottom-start"
                style={{ zIndex: 1300 }}
            >
                <Paper sx={{ mt: 1 }}>
                    <DateRange
                        locale={enUS}
                        onChange={handleDateSelect}
                        ranges={[{
                            startDate: startDate || new Date(),
                            endDate: startDate || new Date(),
                            key: "selection",
                        }]}
                        moveRangeOnFirstSelection={false}
                        months={1}
                        direction="horizontal"
                        showDateDisplay={false}
                    />
                </Paper>
            </Popper>

            <Popper
                open={activePicker === "end"}
                anchorEl={endRef.current}
                placement="bottom-start"
                style={{ zIndex: 1300 }}
            >
                <Paper sx={{ mt: 1 }}>
                    <DateRange
                        locale={enUS}
                        onChange={handleDateSelect}
                        ranges={[{
                            startDate: endDate || new Date(),
                            endDate: endDate || new Date(),
                            key: "selection",
                        }]}
                        moveRangeOnFirstSelection={false}
                        months={1}
                        direction="horizontal"
                        showDateDisplay={false}
                    />
                </Paper>
            </Popper>
        </>
    );
};

export default DateRangePicker;

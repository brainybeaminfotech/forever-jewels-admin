import React from "react";
import { Autocomplete, FormControl, FormHelperText, TextField } from "@mui/material";
import { Controller } from "react-hook-form";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";

interface ReusableAutocompleteProps {
    name: string;
    control: any;
    label: string;
    rules: any;
    options: Array<{ id: any; name: string }>;
    returnFullObject?: boolean;
    error?: boolean;
    helperText?: string;
}

const ReusableSelect: React.FC<ReusableAutocompleteProps> = ({
    name,
    control,
    label,
    rules,
    options,
    returnFullObject = false,
    error = false,
    helperText = "",
}) => {
    return (
        <FormControl fullWidth sx={{ height: "fit-content" }}>
            <Controller
                name={name}
                control={control}
                rules={rules}
                render={({ field }) => (
                    <InputFieldWrapper label={label}>
                        <Autocomplete
                            options={options}
                            getOptionLabel={(option) => option.name || ""}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            value={returnFullObject ? field.value || null : options.find((opt) => opt.id === field.value) || null}
                            onChange={(_, newValue) => {
                                field.onChange(returnFullObject ? newValue : newValue?.id || null);
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    size="small"
                                    error={error}
                                    helperText={helperText}
                                />
                            )}
                        />
                    </InputFieldWrapper>
                )}
            />
        </FormControl>
    );
};

export default ReusableSelect;
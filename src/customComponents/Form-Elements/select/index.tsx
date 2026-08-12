import { Autocomplete, TextField, FormControl } from "@mui/material";
import { InputFieldWrapper } from "../inputField/input-field-wrapper";

interface TccSelectProps {
  label?: any;
  Options?: any[];
  onChange?: (event: any) => void;
  value?: any;
  fullWidth?: boolean;
  sx?: any;
  title?: string;
  disabled?: boolean;
  error?: any;
  isRequired?: boolean;
  id?: string;
  inputLabel?: string;
  defaultValue?: any;
  size?: "small" | "medium";
  InputProps?: any;
  helperText?: string;
  onBlur?: (event: any) => void;
}

const TccSelect = ({
  label,
  Options,
  onChange,
  value,
  fullWidth,
  sx,
  title,
  disabled,
  error,
  isRequired,
  id
}: TccSelectProps) => {
  return (
    <FormControl fullWidth={fullWidth} size="small" sx={sx}>
      <InputFieldWrapper  label={
          <>
            {label}
            {isRequired && <span style={{ color: 'red' }}> *</span>}
          </>
        }>
        <Autocomplete
          options={Options || []}
          getOptionLabel={(option: any) => option[title as any] || ""}
          value={Options?.find((opt: any) => opt.id === value) || null}
          onChange={(event: any, newValue:any) => onChange && onChange({ target: { value: newValue ? newValue.id : "" } })}
          disabled={disabled}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              error={!!error}
            />
          )}
          isOptionEqualToValue={(option, value) => option.id === value.id}
        />
      </InputFieldWrapper>
    </FormControl>
  );
};

export default TccSelect;

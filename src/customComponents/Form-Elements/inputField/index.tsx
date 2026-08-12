import { TextField } from "@mui/material";
import React from "react";
import { InputFieldWrapper } from "./input-field-wrapper";

const TccInput = ({
  error,
  value,
  label,
  placeholder,
  type,
  onChange,
  fullWidth,
  rows,
  multiline,
  sx,
  disabled,
  InputProps,
  inputProps,
  onInvalid,
  isRequired,
  ...rest
}: any) => {

  const validatePositiveNumber = (value: any) => {
    if (type === 'number') {
      if (value === '' || value === '.') {
        return value;
      }
      if (parseFloat(value) >= 0) {
        return value;
      } else {
        return '';
      }
    } else {
      return value;
    }
  };

  return (
    <div className="form-group">
      {/* added * if required is true */}
      <InputFieldWrapper
        label={
          <>
            {label}
            {isRequired && <span style={{ color: 'red' }}> *</span>} 
          </>
        }
      >
        <TextField
          {...rest}
          InputProps={{ readOnly: InputProps }}
          inputProps={inputProps}
          disabled={disabled}
          value={validatePositiveNumber(value)}
          placeholder={placeholder}
          type={type}
          onInvalid={onInvalid}
          error={error}
          fullWidth={fullWidth}
          size="small"
          onChange={onChange}
          rows={rows}
          multiline={multiline}
          sx={{
            "& .MuiOutlinedInput-root": {
              "&.Mui-disabled": {
                "& fieldset": {
                  borderColor: "#ECECEC",
                },
              },
            },
            ...sx,
          }}
        />
      </InputFieldWrapper>
    </div>
  );
};

export default TccInput;

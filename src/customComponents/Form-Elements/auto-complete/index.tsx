import { Autocomplete, TextField } from "@mui/material"

const TCCAutoComplete = ({ sx, disabled, multiple, options, getOptionLabel, onChange, value, fullWidth, label, readOnly, error, helperText, filterSelectedOptions, isOptionEqualToValue }: any) => {

    return (
        <div className="form-group">
            <Autocomplete
                sx={sx}
                disabled={disabled}
                multiple={multiple}
                readOnly={readOnly}
                fullWidth={fullWidth}
                options={options}
                id='autocomplete-outlined'
                getOptionLabel={getOptionLabel}
                onChange={onChange}
                value={value}
                filterSelectedOptions={filterSelectedOptions}
                isOptionEqualToValue={isOptionEqualToValue}
                renderInput={params => <TextField {...params} label={label} error={error} helperText={helperText} />}
                size="small"
            />
        </div>
    )
}

export default TCCAutoComplete
// Numeric regex for carat fields (allows numbers like 1, 1.2, .2)
export const caratInputRegex = /^\d+(\.\d*)?$|^\.\d+$/;

// Strict numeric regex for validation (must be a number, not empty)
export const caratValidationRegex = /^\d+(\.\d+)?$/;

// ** React Imports
import { ChangeEvent, FunctionComponent, ReactNode } from 'react'

// ** MUI Imports
import { Box, ButtonBase, Checkbox, Grid, MenuItem, Select, Stack, Typography } from '@mui/material'

// ** Custom Imports
import { COLORS } from 'src/componets/consts'
import { InputFieldWrapper } from '../Form-Elements/inputField/input-field-wrapper'

const STYLES = {
  border: '#E4E4E7',
  borderDark: '#141414',
  titleColor: 'rgb(51, 48, 60)',
  mutedText: '#9CA0A8',
  radius: '6px',
  panelRadius: '6px'
}

export interface IOptionItem {
  label: string
  value: string
}

interface ISelectionCardProps {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

// ---------- Checkbox card (Website / Configurator) ----------
export const InitializeSelectionCard: FunctionComponent<ISelectionCardProps> = ({ title, description, checked, onChange, disabled = false }) => (
  <Box
    onClick={() => !disabled && onChange(!checked)}
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      height: '100%',
      p: '18px 20px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      bgcolor: disabled ? COLORS.disabled : COLORS.white,
      opacity: disabled ? 0.7 : 1,
      border: `1.5px solid ${checked ? STYLES.borderDark : STYLES.border}`,
      borderRadius: STYLES.radius,
      transition: 'border-color 0.2s ease',
      '&:hover': {
        borderColor: disabled ? (checked ? STYLES.borderDark : STYLES.border) : checked ? STYLES.borderDark : STYLES.mutedText
      }
    }}
  >
    <Checkbox
      checked={checked}
      disabled={disabled}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
      onClick={(e) => e.stopPropagation()}
      disableRipple
      sx={{
        p: 0,
        mt: '2px',
        color: STYLES.mutedText,
        '&.Mui-checked': { color: STYLES.borderDark },
        '&.Mui-disabled': { cursor: 'not-allowed' },
        '&.Mui-disabled.Mui-checked': { color: STYLES.borderDark },
        '& .MuiSvgIcon-root': { fontSize: 22, borderRadius: '6px' }
      }}
    />
    <Box>
      <Typography
        sx={{
          fontSize: 15,
          fontWeight: 600,
          lineHeight: '24px',
          color: STYLES.titleColor,
          fontFamily: 'Montserrat'
        }}
      >
        {title}
      </Typography>
      <Box sx={{
          mt: '2px',
        }}>
        <InputFieldWrapper label={description}></InputFieldWrapper>
      </Box>
    </Box>
  </Box>
)

interface ISectionPanelProps {
  title: string
  hint: string
  children: ReactNode
}

// ---------- Rounded panel with "• Title" header and right-aligned hint ----------
export const InitializeSectionPanel: FunctionComponent<ISectionPanelProps> = ({ title, hint, children }) => (
  <Box
    sx={{
      bgcolor: COLORS.white,
      border: `1px solid ${STYLES.border}`,
      borderRadius: STYLES.panelRadius,
      p: { xs: '16px', sm: '20px 24px' }
    }}
  >
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent='space-between'
      gap='4px'
    >
      <Stack direction='row' alignItems='center' gap='10px'>
        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STYLES.titleColor, flexShrink: 0 }} />
        <Typography
          sx={{ fontSize: 14, fontWeight: 600, lineHeight: '24px', color: STYLES.titleColor, fontFamily: 'Montserrat' }}
        >
          {title}
        </Typography>
      </Stack>

      <Box >
        <InputFieldWrapper label={hint}></InputFieldWrapper>
      </Box>
    </Stack>
    {children}
  </Box>
)

interface ITextActionButtonProps {
  label: string
  onClick: () => void
  muted?: boolean
}

// ---------- Small ghost pill button (Select all / Clear) ----------
export const InitializeActionButton: FunctionComponent<ITextActionButtonProps> = ({ label, onClick, muted = false }) => (
  <ButtonBase
    onClick={onClick}
    disableRipple
    sx={{
      px: '14px',
      py: '5px',
      borderRadius: '6px',
      border: `1px solid ${STYLES.border}`,
      bgcolor: COLORS.white,
      fontFamily: 'Montserrat',
      fontSize: 13,
      fontWeight: 600,
      lineHeight: '20px',
      color: muted ? STYLES.mutedText : STYLES.titleColor,
      transition: 'border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease',
      '&:hover': {
        borderColor: STYLES.borderDark,
        bgcolor: COLORS.faGray,
        color: STYLES.titleColor
      },
      '&.Mui-focusVisible': {
        outline: `2px solid ${STYLES.borderDark}`,
        outlineOffset: '1px'
      }
    }}
  >
    {label}
  </ButtonBase>
)

interface IModuleChipProps {
  label: string
  checked: boolean
  onToggle: () => void
  disabled?: boolean
}

// ---------- Pill chip with round check indicator ----------
export const InitializeModuleChip: FunctionComponent<IModuleChipProps> = ({ label, checked, onToggle, disabled = false }) => (
  <Box
    onClick={() => !disabled && onToggle()}
    role='checkbox'
    aria-checked={checked}
    aria-disabled={disabled}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
      p: '10px 18px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      userSelect: 'none',
      bgcolor: disabled ? COLORS.disabled : COLORS.white,
      opacity: disabled ? 0.7 : 1,
      border: `1px solid ${checked ? STYLES.borderDark : STYLES.border}`,
      borderRadius: '999px',
      transition: 'border-color 0.2s ease',
      '&:hover': { borderColor: disabled ? (checked ? STYLES.borderDark : STYLES.border) : checked ? STYLES.borderDark : STYLES.mutedText }
    }}
  >
    <Box
      sx={{
        width: 18,
        height: 18,
        flexShrink: 0,
        borderRadius: '50%',
        border: checked ? 'none' : `1.5px solid ${STYLES.border}`,
        bgcolor: checked ? STYLES.borderDark : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {checked && (
        <svg width='10' height='8' viewBox='0 0 10 8' fill='none' xmlns='http://www.w3.org/2000/svg'>
          <path d='M1 4L3.7 6.7L9 1.3' stroke='#fff' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      )}
    </Box>
    <Typography sx={{ fontSize: 13, fontWeight: 500, lineHeight: '22px', color: "black", fontFamily: 'Montserrat' }}>
      {label}
    </Typography>
  </Box>
)

export interface IInitializeDataValue {
  website: boolean
  configurator: boolean
  websiteTemplate: string
  configuratorModules: string[]
}

export interface IInitializeDataErrors {
  selection?: string
  websiteTemplate?: string
  configuratorModules?: string
}

export const INITIALIZE_DATA_DEFAULT: IInitializeDataValue = {
  website: false,
  configurator: false,
  websiteTemplate: '',
  configuratorModules: []
}

// Returns only the errors that apply to the currently checked sections
export const validateInitializeData = (value: IInitializeDataValue): IInitializeDataErrors => {
  const errors: IInitializeDataErrors = {}
  if (!value?.website && !value?.configurator) {
    errors.selection = 'Please select at least one option: Website or Configurator.'
  }
  if (value?.website && !value?.websiteTemplate) {
    errors.websiteTemplate = 'Website Template is required'
  }
  if (value?.configurator && value?.configuratorModules?.length === 0) {
    errors.configuratorModules = 'Please select at least one configurator module'
  }

  return errors
}

interface IInitializeDataSectionProps {
  value: IInitializeDataValue
  onChange: (value: IInitializeDataValue) => void
  templateOptions: IOptionItem[]
  moduleOptions: IOptionItem[]
  errors?: IInitializeDataErrors
  disabled?: boolean
  // When a subscription plan drives the selection, the Website/Configurator
  // toggles and the configurator modules are locked to what the plan grants —
  // the website template stays editable since a plan doesn't dictate one.
  planLocked?: boolean
}

// ---------- Composed "Initialize Data" section ----------
const InitializeDataSection: FunctionComponent<IInitializeDataSectionProps> = ({
  value,
  onChange,
  templateOptions,
  moduleOptions,
  errors = {},
  disabled = false,
  planLocked = false
}) => {
  const update = (patch: Partial<IInitializeDataValue>) => {
    if (disabled) return
    onChange({ ...value, ...patch })
  }

  const toggleModule = (moduleValue: string) => {
    const selected = value?.configuratorModules.includes(moduleValue)
      ? value?.configuratorModules.filter((m) => m !== moduleValue)
      : [...value?.configuratorModules, moduleValue]
    update({ configuratorModules: selected })
  }

  return (
    <Box>
      {/* Section heading with trailing rule */}
      <Stack direction='row' alignItems='center' gap='14px'>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            color: '#7A7E87',
            whiteSpace: 'nowrap',
            fontFamily: 'Montserrat'
          }}
        >
          Initialize Data
        </Typography>
        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: STYLES.border }} />
      </Stack>

      <Box sx={{ mt: 3, mb: 3 }}>
        <InputFieldWrapper label="Pick what to copy in from a template so the client is ready to use right away — no manual setup afterward."></InputFieldWrapper>
      </Box>

      {/* Website / Configurator cards */}
      <Grid container spacing={4} sx={{ mt: 0 }}>
        <Grid item xs={12} sm={6}>
          <InitializeSelectionCard
            title='Website'
            description='Copies CMS content, pages, settings and configuration from a website template.'
            checked={value?.website}
            onChange={(checked) => update({ website: checked })}
            disabled={disabled || planLocked}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <InitializeSelectionCard
            title='Configurator'
            description='Copies the product-configurator modules you select from the master source.'
            checked={value?.configurator}
            onChange={(checked) => update({ configurator: checked })}
            disabled={disabled || planLocked}
          />
        </Grid>
      </Grid>
      {planLocked && (
        <Typography sx={{ mt: '8px', fontSize: 12, lineHeight: '18px', color: STYLES.mutedText, fontFamily: 'Montserrat' }}>
          Determined by the selected subscription plans.
        </Typography>
      )}
      {errors.selection && (
        <Typography sx={{ mt: '8px', fontSize: 12, lineHeight: '18px', color: COLORS.red, fontFamily: 'Montserrat' }}>
          {errors.selection}
        </Typography>
      )}

      {/* Website template panel */}
      {value?.website && (
      <Box sx={{ mt: 4 }}>
        <InitializeSectionPanel title='Website template' hint='Required when Website is selected'>
          <Typography
            sx={{
              mt: '16px',
              mb: '10px',
              fontSize: 13,
              fontWeight: 500,
              lineHeight: '22px',
              color: STYLES.titleColor,
              fontFamily: 'Montserrat'
            }}
          >
            Choose a template to copy from
          </Typography>
          <Select
            fullWidth
            size='small'
            displayEmpty
            disabled={disabled}
            value={value?.websiteTemplate}
            onChange={(e) => update({ websiteTemplate: e.target.value })}
            renderValue={(selected: string) => {
              if (!selected) {
                return <Typography sx={{ color: STYLES.mutedText, fontSize: 14, fontFamily: 'Montserrat' }}>Select a website template…</Typography>
              }

              return templateOptions?.find((t) => t?.value === selected)?.label ?? selected
            }}
            error={!!errors.websiteTemplate}
            sx={{
              borderRadius: STYLES.radius,
              fontFamily: 'Montserrat',
              fontSize: 14,
              '& .MuiSelect-select': { p: '8px 16px' },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: errors.websiteTemplate ? COLORS.red : STYLES.border },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: errors.websiteTemplate ? COLORS.red : STYLES.mutedText },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: errors.websiteTemplate ? COLORS.red : STYLES.borderDark, borderWidth: '1px' }
            }}
          >
            {templateOptions?.length === 0 && (
              <MenuItem disabled value='' sx={{ fontFamily: 'Montserrat', fontSize: 15 }}>
                No templates available
              </MenuItem>
            )}
            {templateOptions?.map((option) => (
              <MenuItem key={option.value} value={option.value} sx={{ fontFamily: 'Montserrat', fontSize: 15 }}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
          {errors.websiteTemplate && (
            <Typography sx={{ mt: '6px', fontSize: 12, lineHeight: '18px', color: COLORS.red, fontFamily: 'Montserrat' }}>
              {errors.websiteTemplate}
            </Typography>
          )}
        </InitializeSectionPanel>
      </Box>
      )}

      {/* Configurator modules panel */}
      {value?.configurator && (
      <Box sx={{ mt: 4 }}>
        <InitializeSectionPanel title='Configurator modules' hint='Only checked modules are copied'>
          <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mt: '14px' }}>
            <Typography sx={{ fontSize: 14, color: "black", fontFamily: 'Montserrat' }}>
              {value?.configuratorModules?.length} selected
            </Typography>
            {!disabled && !planLocked && (
              <Stack direction='row' alignItems='center' gap='10px'>
                <InitializeActionButton
                  label='Select all'
                  onClick={() => update({ configuratorModules: moduleOptions?.map((m) => m?.value) })}
                />
                <InitializeActionButton
                  label='Clear'
                  muted
                  onClick={() => update({ configuratorModules: [] })}
                />
              </Stack>
            )}
          </Stack>

          <Box sx={{ mt: '16px', display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            {moduleOptions?.map((module) => (
              <InitializeModuleChip
                key={module.value}
                label={module.label}
                checked={value?.configuratorModules.includes(module.value)}
                onToggle={() => toggleModule(module.value)}
                disabled={disabled || planLocked}
              />
            ))}
          </Box>
          {errors.configuratorModules && (
            <Typography sx={{ mt: '10px', fontSize: 12, lineHeight: '18px', color: COLORS.red, fontFamily: 'Montserrat' }}>
              {errors.configuratorModules}
            </Typography>
          )}
        </InitializeSectionPanel>
      </Box>
      )}
    </Box>
  )
}

export default InitializeDataSection

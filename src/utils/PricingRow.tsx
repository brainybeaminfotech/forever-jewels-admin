import { Icon } from '@iconify/react'
import { Grid, Typography } from '@mui/material'
import { ReactNode } from 'react'

type PricingRowProps = {
  label: ReactNode
  value: ReactNode
  isBold?: boolean
  showIcon?: boolean
  color?: string
  valueColor?: string
}

export const PricingRow = ({
  label,
  value,
  isBold = false,
  showIcon = false,
  color = 'gray',
  valueColor
}: PricingRowProps) => (
  <>
    <Grid item xs={7}>
      <Typography
        sx={{
          fontSize: 14,
          color,
          display: 'flex',
          alignItems: 'center',
          fontWeight: isBold ? 700 : 400
        }}
      >
        {label}
        {showIcon && (
          <Icon
            icon='mdi:information-outline'
            style={{ marginLeft: 4, fontSize: '14px', opacity: 0.5 }}
          />
        )}
      </Typography>
    </Grid>
    <Grid item xs={5}>
      <Typography
        sx={{
          fontSize: 14,
          textAlign: 'right',
          fontWeight: isBold ? 700 : 500,
          color: valueColor || (isBold ? 'text.primary' : 'inherit')
        }}
      >
        {value}
      </Typography>
    </Grid>
  </>
)

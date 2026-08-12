import { Typography } from '@mui/material'
import WebButton from '../Button'
// or wherever your WebButton is located

interface HelpButtonProps {
  href: string
  label?: string
}

const HelpButton = ({
  href,
}: HelpButtonProps) => {
  return (
    <WebButton
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      variant="contained"
      startIcon={
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          width="18"
          height="18"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      }
    >
      <Typography
        component="span"
        sx={{
          color: 'inherit',
          fontSize: 'inherit',
          fontWeight: 'inherit',
          lineHeight: 1,
        }}
      >
       View Documentation
      </Typography>
    </WebButton>
  )
}

export default HelpButton
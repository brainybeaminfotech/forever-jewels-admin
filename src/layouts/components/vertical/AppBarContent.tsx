// ** MUI Imports
import { Card } from '@mui/material'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'

// ** Icon Imports
import Icon from 'src/@core/components/icon'


// ** Type Import
import { Settings } from 'src/@core/context/settingsContext'

// ** Components
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown'
import { appErrors, COLORS } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import { CompanyInfoContext } from 'src/context/company_info'
import { localStorageUtils } from 'src/utils/localStorageUtils'

interface Props {
  hidden: boolean
  settings: Settings
  toggleNavVisibility: () => void
  saveSettings: (values: Settings) => void
}

const countDownDuration = 120 * 60 * 1000;

const AppBarContent = (props: Props) => {
  const [timeLeft, setTimeLeft] = useState(countDownDuration);

  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props

  const { companyInfo } = useContext(CompanyInfoContext)

  const userInfo = localStorageUtils.getUserInfo()
  const router = useRouter();

  useEffect(() => {
    let startTime = localStorage.getItem('timer_start_time');

    if (!startTime) {
      const now = Date.now();
      localStorage.setItem('timer_start_time', now.toString());
      startTime = now.toString();
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const passedTime = now - Number(startTime);
      const remainingTime = countDownDuration - passedTime;

      setTimeLeft(remainingTime > 0 ? remainingTime : 0);

      if (remainingTime <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const colorChange = timeLeft <= 10 * 60 * 1000;

  useEffect(() => {
    if (userInfo?.is_super_admin) {
      if (timeLeft === 0) {
        router.replace(
          {
            pathname: router.pathname,
            query: {},
          },
          undefined,
          { shallow: true }
        );
        localStorage.removeItem('timer_start_time');
        localStorageUtils.removeAcessToken();
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    }

  }, [timeLeft, router]);

  return (
    <Card sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Box className='actions-left' sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
        {hidden ? (
          <IconButton color='inherit' sx={{ ml: 0 }} onClick={toggleNavVisibility}>
            <Icon fontSize='1.5rem' icon='tabler:menu-2' />
          </IconButton>
        ) : null}
        <WebButton
          variant="contained"
          sx={{ ml: 2 }}
          fontColor={COLORS.white}
          href={companyInfo?.web_setting?.fronted_base_url}
          target='_blank'
        >
          View Store
        </WebButton>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', my: 2, }}>
        {userInfo?.is_super_admin && <Box sx={{ mr: 4 }}>
          {formatTime(timeLeft) !== '00:30:00' && <Box sx={{ fontSize: '1rem', fontWeight: 'bold', textAlign: 'center', }}>
            Time Left: <span style={{ color: colorChange ? 'red' : 'black' }}>{formatTime(timeLeft)}</span>
          </Box>}
        </Box>}
        <UserDropdown settings={settings} />
      </Box>
    </Card>
  )
}

export default AppBarContent
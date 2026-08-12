import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import RingConfig from "src/componets/Icons/RingConfig"
import ConfigSetting from "src/customComponents/config-setting"

const RingConfigurator = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <RingConfig />
                        <span>Ring Configurator</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/ring-configurator" />}
            />
            <ConfigSetting title="Ring" configKey={CONFIGURATOR_MANAGE_KEY.RingConfigurator} />
        </>
    )
}
export default RingConfigurator

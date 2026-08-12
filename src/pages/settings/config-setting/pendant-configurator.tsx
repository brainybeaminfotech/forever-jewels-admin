import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import PendentConfig from "src/componets/Icons/PendantConfig"
import ConfigSetting from "src/customComponents/config-setting"

const PendantConfigurator = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <PendentConfig />
                        <span>Pendant Configurator</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/pendant-configurator" />}
            />
            <ConfigSetting title="Pendant" configKey={CONFIGURATOR_MANAGE_KEY.PendantConfigurator} />
        </>
    )
}
export default PendantConfigurator

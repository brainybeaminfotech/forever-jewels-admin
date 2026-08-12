import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import Earings from "src/componets/Icons/Earings"
import ConfigSetting from "src/customComponents/config-setting"

const ErringConfigurator = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Earings />
                        <span>Earring Configurator</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/earring-configurator" />}
            />
            <ConfigSetting title="Earring" configKey={CONFIGURATOR_MANAGE_KEY.EarringConfigurator} showBackMaster={true} showPushMaster={true}/>
        </>
    )
}
export default ErringConfigurator

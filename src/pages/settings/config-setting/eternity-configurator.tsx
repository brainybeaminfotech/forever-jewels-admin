import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import EternityConfig from "src/componets/Icons/EternityConfig"
import ConfigSetting from "src/customComponents/config-setting"

const EternityConfigurator = () => {
    return (
        <> <CardHeader
            title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <EternityConfig />
                    <span>Eternity Configurator</span>
                </Box>
            }
            action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/eternity-configurator" />}
        />
            <ConfigSetting title="Eternity Band" configKey={CONFIGURATOR_MANAGE_KEY.EternityBandConfigurator} showHead={false} showShank={false} showHeadImage={false} showSideDiamondColorClarity={false} showSideDiamondCut={false}/>
        </>
    )
}
export default EternityConfigurator

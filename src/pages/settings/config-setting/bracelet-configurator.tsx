import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import BraceletConfig from "src/componets/Icons/BraceletConfig"
import ConfigSetting from "src/customComponents/config-setting"

const BraceletConfigurator = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <BraceletConfig />
                        <span>Bracelet Configurator</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/bracelet-configurator" />}
            />
            <ConfigSetting title="Bracelet" configKey={CONFIGURATOR_MANAGE_KEY.BraceletConfigurator} showHead={false} showShank={false} showHeadImage={false} showSideDiamondColorClarity={false} showSideDiamondCut={false}/>
        </>
    )
}
export default BraceletConfigurator

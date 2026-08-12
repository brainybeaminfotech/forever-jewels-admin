import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import HelpButton from "src/componets/HelpButton"
import ThreeStoneConfig from "src/componets/Icons/ThreeStoneConfig"
import ConfigSetting from "src/customComponents/config-setting"

const ThreeStoneConfigurator = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <ThreeStoneConfig />
                        <span>ThreeStone Configurator</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/config-setting/three-stone-configurator" />}
            />
            <ConfigSetting title="Three Stone Ring" configKey={CONFIGURATOR_MANAGE_KEY.ThreeStoneConfigurator} showHead={false} showHeadImage={false} showHeadSideDiamondColorClarity={false} showHeadDiamondCut={true} />
        </>
    )
}
export default ThreeStoneConfigurator
import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import ConfigSetting from "src/customComponents/config-setting"

const HLDProducts = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <span>HLD Products</span>
                    </Box>
                }
            />
            <ConfigSetting
                title="HLD Products"
                configKey={CONFIGURATOR_MANAGE_KEY.HLDProducts}
                showMetal={false}
                showMetalTone={false}
                showMetalKarat={false}
                showDiamondShape={false}
                showDiamondColorClarity={true}
                showSideDiamondColorClarity={false}
                showStone={false}
                showDiamondCut={true}
                showSideSetting={false}
                showCarat={false}
                showShank={false}
                showHead={false}
                showSideSettingImage={false}
                showHeadImage={false}
                showStoneType={true}
                showSideDiamondCut={false}
                showSideStoneType={false}
            />
        </>
    )
}
export default HLDProducts

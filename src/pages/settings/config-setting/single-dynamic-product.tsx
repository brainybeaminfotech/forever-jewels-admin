import { Box, CardHeader } from "@mui/material"
import { CONFIGURATOR_MANAGE_KEY } from "src/AppConstants"
import ConfigSetting from "src/customComponents/config-setting"

const SingleDynamicProduct = () => {
    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <span>Single Dynamic Product</span>
                    </Box>
                }
            />
            <ConfigSetting
                title="Single Dynamic Product"
                configKey={CONFIGURATOR_MANAGE_KEY.SingleDynamicProduct}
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
export default SingleDynamicProduct

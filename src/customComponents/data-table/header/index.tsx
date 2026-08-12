// ** MUI Imports
import { Icon } from '@iconify/react'
import { CircularProgress, IconButton, Menu, MenuItem, Select } from '@mui/material'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Image from 'next/image'
import { useRef, useState } from 'react'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/componets/consts'

// ** Icon Imports


const TCCTableHeader = ({ isExcel, onChange, toggle, permissions, value, isButton, ButtonName, searchField, exportButton, infoButton, infotoggle, importButton, uploadOnClick, onChangeUpload, configButton, fileDownload, uploadFileName, loading, exportClick, isProductButton, normalProductClick, variantProductClick, onDynamicExportClick, onWithoutVariantExportClick, onVariantExportClick, chooseSettingsProductClick, buttonLabel, addButtonAndBulkUpload, IsSyncButtonName, isSync, syncApiCall, syncLoading, dropdown1Options, dropdown1Value, onDropdown1Change, dropdown2Options, dropdown2Value, onDropdown2Change, searchPlaceholder, hideSearch, onBulkEditUpload, bulkEditFileName, productExport, productExportButton, handleProductExport, onExportClick, handleProductExportButtonName, onExportClickButtonName, isExportProductButton }: any) => {
  const [anchorElProduct, setAnchorElProduct] = useState<null | HTMLElement>(null)
  const [anchorElExport, setAnchorElExport] = useState<null | HTMLElement>(null)
  const [configProductExportAnchorEl, setConfigProductExportAnchorEl] = useState<null | HTMLElement>(null)

  const handleOpenMenu = (setAnchorEl: any) => (event: any) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = (setAnchorEl: any, callback: any) => () => {
    setAnchorEl(null);
    if (callback) callback();
  };

  const isDisabled = Array.isArray(permissions) ? !permissions.some(action => action?.name_action === "Add") : false;
  const isDisabledEdit = Array.isArray(permissions) ? !permissions.some(action => action?.name_action === "Edit") : false;

  return (
    <Box
      sx={{
        py: 4,
        px: 6,
        pr: 4,
        pl: 4,
        rowGap: 2,
        columnGap: 4,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      {exportButton ? <WebButton disabled={isDisabled} variant='contained' startIcon={<Icon icon='tabler:upload' />} onClick={exportClick}>
        Export
      </WebButton> : <></>}


      {importButton ?
        <>
          <div style={{ display: 'flex', alignItems: 'center', marginRight: '-15px' }}>
            <div>
              <WebButton endIcon={<Icon icon='material-symbols:upload' fontSize='1.125rem' />} disabled={isDisabled} component='label' variant='contained' htmlFor='upload-file' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                <input className="MuiButtonBase-root MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium css-ya582n-MuiButtonBase-root-MuiButton-root"
                  hidden
                  style={{ fontSize: '15px' }}
                  type="file"
                  accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                  onChange={(e: any) => {
                    onChangeUpload(e);
                    e.target.value = '';
                  }}
                  id="upload-file"
                />
                upload File
              </WebButton>
            </div>
            {uploadFileName && <div style={{ marginRight: '10px' }}>
              <p>{uploadFileName}</p>
            </div>}
          </div>
          <div style={{ display: 'flex' }}>
            <WebButton startIcon={<Icon icon='vaadin:refresh' fontSize='1.125rem' />} disabled={isDisabled} onClick={uploadOnClick} variant='contained' sx={{ mr: 1 }}>
              Apply Changes
            </WebButton>
            <WebButton startIcon={<Icon fontSize='1.125rem' icon='tabler:plus' />} disabled={isDisabled} onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
              {buttonLabel}
            </WebButton>
          </div>
        </> :
        <>
          {!hideSearch && (
            <TextField
              size='small'
              value={value}
              placeholder={searchPlaceholder || 'Search'}
              onChange={onChange}
            />
          )}

          {infoButton ? <Box sx={{ display: 'flex', alignItems: 'center' }} >
            <WebButton variant='contained' startIcon={<Icon icon='uil:info' fontSize='1.125rem' />} sx={{ '& svg': { mr: 2 }, mr: 2 }} onClick={infotoggle}>
              Info
            </WebButton>
            {isButton ?
              <WebButton
                variant="contained"
                fontColor={COLORS.white}
                disabled={isDisabled}
                startIcon={<Icon icon='tabler:plus' />}
                onClick={toggle}>
                {ButtonName}
              </WebButton>
              : <></>} </Box> :
            <>
              {isButton && isExcel ?
                <Box display={'flex'} alignItems={'center'}>
                  <Image
                    src="/images/excel.png"
                    alt="Export excel"
                    width={30}
                    height={28}
                    style={{ marginRight: '5px', cursor: 'pointer', borderRadius: '5px' }}
                    onClick={fileDownload}
                  />
                  {isSync && IsSyncButtonName ? <WebButton
                    variant="contained"
                    style={{ marginRight: '5px', cursor: 'pointer', borderRadius: '5px' }}
                    fontColor={COLORS.white}
                    disabled={isDisabled || syncLoading}
                    isLoading={syncLoading}
                    startIcon={<Icon icon='mdi:sync' />}
                    onClick={syncApiCall}>
                    {IsSyncButtonName}
                  </WebButton> : <></>}
                  <WebButton
                    variant="contained"
                    fontColor={COLORS.white}
                    disabled={isDisabled}
                    startIcon={<Icon icon='tabler:plus' />}
                    onClick={toggle}>
                    {ButtonName}
                  </WebButton>
                </Box>
                : <>
                  {isButton ? <WebButton
                    variant="contained"
                    fontColor={COLORS.white}
                    disabled={isDisabled}
                    startIcon={<Icon icon='tabler:plus' />}
                    onClick={toggle}>
                    {ButtonName}
                  </WebButton> : <></>}
                </>}
            </>
          }

        </>
      }


      {configButton ? <Box sx={{ rowGap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        {productExportButton && <Button disabled={isDisabled} hidden onClick={productExport} variant='contained' sx={{ mr: 2}} style={{ fontSize: '12px' }}>
          <Icon icon='material-symbols:download' fontSize='1.125rem' style={{marginRight:"2px"}} />
          Export Product
        </Button>}

        {/* Export Button */}
        {isExportProductButton && <Box>
          <Button
            variant="contained"
            color={configProductExportAnchorEl ? 'secondary' : 'primary'}
            startIcon={<Icon icon="material-symbols:download" style={{fontSize:'1.125rem'}} />}
            onClick={handleOpenMenu(setConfigProductExportAnchorEl)}
            aria-label="Export actions"
            aria-controls={configProductExportAnchorEl ? 'export-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={configProductExportAnchorEl ? 'true' : undefined}
            sx={{ mr: 2}} style={{ fontSize: '12px' }}
          >
            Export
          </Button>
          <Menu
            id="export-menu"
            anchorEl={configProductExportAnchorEl}
            open={Boolean(configProductExportAnchorEl)}
            onClose={handleCloseMenu(setConfigProductExportAnchorEl, null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{ mt: 0.5 }}
          >
            <MenuItem onClick={handleCloseMenu(setConfigProductExportAnchorEl, handleProductExport)}>
              <Icon icon="tabler:download" style={{ marginRight: 8 }} />
              {handleProductExportButtonName}
            </MenuItem>
            <MenuItem onClick={handleCloseMenu(setConfigProductExportAnchorEl, onExportClick)}>
              <Icon icon="tabler:download" style={{ marginRight: 8 }} />
               {onExportClickButtonName}
            </MenuItem>
          </Menu>
        </Box>}
        <Button disabled={isDisabled} hidden onClick={fileDownload} variant='contained' sx={{ mr: 2, py: 2 }}>
          <Icon icon='material-symbols:download' fontSize='1.125rem' />
        </Button>
        <Button disabled={isDisabled} component='label' variant='contained' htmlFor='account-settings-upload-image' sx={{ mr: 2, py: 2 }}>
          <Icon icon='material-symbols:upload' fontSize='1.125rem' />
          <input
            hidden
            id='account-settings-upload-image'
            style={{ marginRight: '5px', fontSize: '15' }}
            type="file"
            accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
           onChange={(e) => {
             onChangeUpload(e);
              e.target.value = ''; 
            }}
          />

        </Button>
        <p>{uploadFileName}</p>
        {onBulkEditUpload && (
          <Button disabled={isDisabledEdit} component='label' variant='contained' htmlFor='bulk-edit-upload-file' sx={{ mr: 2, py: '7px', fontSize: '12px' }}>
            <Icon icon='material-symbols:upload' fontSize='1.125rem' style={{ marginRight: '4px' }} />
            Bulk Edit
            <input
              hidden
              id='bulk-edit-upload-file'
              type="file"
              accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={(e: any) => {
                onBulkEditUpload(e);
                e.target.value = '';
              }}
            />
          </Button>
        )}
        {bulkEditFileName && <p style={{ marginRight: '8px' }}>{bulkEditFileName}</p>}
        <WebButton isLoading={loading} disabled={isDisabled} onClick={uploadOnClick} variant='contained' sx={{ mr: 2 }}>

          Apply Changes
        </WebButton>
      </Box> :
        <></>
      }
      {searchField && <Box sx={{ rowGap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size='small'
          value={value}
          placeholder={searchPlaceholder || 'Search'}
          onChange={onChange}
        />
      </Box>}

      {isProductButton ?
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 1 }}>
          {/* Product Button */}
          <Button
            variant="contained"
            color={anchorElProduct ? 'secondary' : 'primary'}
            startIcon={<Icon icon="tabler:plus" />}
            onClick={handleOpenMenu(setAnchorElProduct)}
            aria-label="Product actions"
            aria-controls={anchorElProduct ? 'product-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={anchorElProduct ? 'true' : undefined}
            sx={{ textTransform: 'none', minWidth: { xs: 'auto', sm: 120 }, px: { xs: 1, sm: 2 } }}
          >
            Product
          </Button>
          <Menu
            id="product-menu"
            anchorEl={anchorElProduct}
            open={Boolean(anchorElProduct)}
            onClose={handleCloseMenu(setAnchorElProduct, null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            sx={{ mt: 0.5 }}
          >
            <MenuItem onClick={handleCloseMenu(setAnchorElProduct, normalProductClick)}>
              <Icon icon="tabler:package" style={{ marginRight: 8 }} />
              Add Normal Product
            </MenuItem>
            <MenuItem onClick={handleCloseMenu(setAnchorElProduct, variantProductClick)}>
              <Icon icon="fluent-mdl2:product-variant" style={{ marginRight: 8 }} />
              Add Variant Product
            </MenuItem>
            <MenuItem onClick={handleCloseMenu(setAnchorElProduct, chooseSettingsProductClick)}>
              <Icon icon="mdi:cog-outline" style={{ marginRight: 8 }} />
              Add Choose Settings Product
            </MenuItem>
          </Menu>

          {/* Export Button */}
          <Button
            variant="contained"
            color={anchorElExport ? 'secondary' : 'primary'}
            startIcon={<Icon icon="tabler:upload" />}
            onClick={handleOpenMenu(setAnchorElExport)}
            aria-label="Export actions"
            aria-controls={anchorElExport ? 'export-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={anchorElExport ? 'true' : undefined}
            sx={{ textTransform: 'none', minWidth: { xs: 'auto', sm: 120 }, px: { xs: 1, sm: 2 } }}
          >
            Export
          </Button>
          <Menu
            id="export-menu"
            anchorEl={anchorElExport}
            open={Boolean(anchorElExport)}
            onClose={handleCloseMenu(setAnchorElExport, null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{ mt: 0.5 }}
          >
            <MenuItem onClick={handleCloseMenu(setAnchorElExport, onDynamicExportClick)}>
              <Icon icon="tabler:download" style={{ marginRight: 8 }} />
              Normal Product Export
            </MenuItem>
            <MenuItem onClick={handleCloseMenu(setAnchorElExport, onVariantExportClick)}>
              <Icon icon="tabler:download" style={{ marginRight: 8 }} />
              Variant Product Export
            </MenuItem>
          </Menu>
        </Box>
        : <></>}

      {addButtonAndBulkUpload ?
        <Box sx={{ display: 'flex',justifyContent: 'end', gap: 2, flexWrap: 'wrap', p: 1}}>
          <WebButton endIcon={<Icon icon='material-symbols:download' fontSize='1.125rem' />} disabled={isDisabled} hidden onClick={fileDownload} variant='contained'>
            Download
          </WebButton>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <WebButton endIcon={<Icon icon='material-symbols:upload' fontSize='1.125rem' />} disabled={isDisabled} component='label' variant='contained' htmlFor='upload-file'>
              <input className="MuiButtonBase-root MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium css-ya582n-MuiButtonBase-root-MuiButton-root"
                hidden
                style={{ fontSize: '15px' }}
                type="file"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={(e: any) => {
                  onChangeUpload(e);
                  e.target.value = '';
                }}
                id="upload-file"
              />
              upload
            </WebButton>
            {uploadFileName && <Box sx={{ mr: 2, ml: 2 }}>
              <span>{uploadFileName}</span>
            </Box>}
          </Box>
          <Box sx={{ display: 'flex' }}>
            <WebButton startIcon={<Icon icon='vaadin:refresh' fontSize='1.125rem' />} disabled={isDisabled} onClick={uploadOnClick} variant='contained' >
              Apply
            </WebButton>
          </Box>
          <WebButton
            variant="contained"
            fontColor={COLORS.white}
            disabled={isDisabled}
            startIcon={<Icon icon='tabler:plus' />}
            onClick={toggle}>
            {ButtonName}
          </WebButton>
        </Box>
        : <></>}

      {/* Dropdowns at the right end */}
      {(dropdown1Options || dropdown2Options) && (
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {dropdown1Options && (
            <Select
              size="small"
              displayEmpty
              value={dropdown1Value || ''}
              onChange={onDropdown1Change}
              sx={{ minWidth: 150 }}
            >
              {dropdown1Options.map((option: any) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          )}

          {dropdown2Options && (
            <Select
              size="small"
              displayEmpty
              value={dropdown2Value || ''}
              onChange={onDropdown2Change}
              sx={{ minWidth: 150 }}
            >
              {dropdown2Options.map((option: any) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          )}
        </Box>
      )}
    </Box>
  )
}

export default TCCTableHeader

/* eslint-disable lines-around-comment */
// ** MUI Imports

import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/data/enum'

const fancyColorIntensity = () => {
  const column = [
    {
      width: 150,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 150,
      value: 'sort_code',
      headerName: 'code',
      field: 'sort_code',
      text: 'text'
    },
    {
      width: 150,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    }
  ]

  return (
    <MasterComponent
      Title='Fancy Color Intensity'
      EditorField={true}
      MasterType={MasterType.fancyColorIntensity}
      ColumnData={column}
      AddImage={false}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=''
    />
  )
}

export default fancyColorIntensity

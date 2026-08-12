/* eslint-disable lines-around-comment */
// ** MUI Imports

import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/data/enum'

const Tags = () => {

  const column = [
    {
      width: 100,

      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 100,

      value: 'sort_code',
      headerName: 'code',
      field: 'sort_code',
      text: 'text'
    },
  ]

  return (
    <MasterComponent
      Title='Country'
      EditorField={true}
      MasterType={MasterType.country}
      ColumnData={column}
      AddImage={false}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=""
    />
  )
}

export default Tags

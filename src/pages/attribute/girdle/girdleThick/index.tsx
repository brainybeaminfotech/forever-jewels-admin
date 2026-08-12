/* eslint-disable lines-around-comment */
// ** MUI Imports

import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/data/enum'

const GirdleThick = () => {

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
      Title='Girdle Thick'
      EditorField={true}
      MasterType={MasterType.GirdleThick}
      ColumnData={column}
      AddImage={false}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=""
    />
  )
}

export default GirdleThick

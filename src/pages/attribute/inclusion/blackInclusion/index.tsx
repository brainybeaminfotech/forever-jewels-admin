/* eslint-disable lines-around-comment */
// ** MUI Imports

import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/data/enum'

const BlackInclusion = () => {
  const column = [
    {
      width: 100,
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars',
      value: 'image_path'
    },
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
      Title='Black Inclusion'
      EditorField={true}
      MasterType={MasterType.blackInclusion}
      ColumnData={column}
      AddImage={true}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=''
    />
  )
}

export default BlackInclusion

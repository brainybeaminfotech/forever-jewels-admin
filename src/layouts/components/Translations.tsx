import { Typography } from "@mui/material"



interface Props {
  text: string
}

const Translations = ({ text }: Props) => {



  return <Typography sx={{ fontFamily: 'Montserrat', fontSize: 14 }}>{text}</Typography>
}

export default Translations

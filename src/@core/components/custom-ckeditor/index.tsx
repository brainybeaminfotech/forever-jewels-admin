// ** Next Import
import dynamic from 'next/dynamic'

// ! To avoid 'Window is not defined' error
const Editor = dynamic(() => import('../../../customComponents/Form-Elements/ck-editor'), { ssr: false });

export default Editor

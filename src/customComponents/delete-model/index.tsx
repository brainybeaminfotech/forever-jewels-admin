import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, } from "@mui/material"
import WebButton from "src/componets/Button"

const DeleteDataModel = (props: any) => {

    return (
        <div>
            <Dialog
                open={props?.showModel}
                onClose={() => props?.toggle(!props?.showModel)}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">Are you Sure?</DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you Sure You would like to delete ?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <WebButton isLoading={props?.loading} disabled={props?.showModel === false || props?.loading || props?.disabled} fontColor='green' id="delete-button" onClick={() => props?.onClick()} >
                        YES
                    </WebButton>
                    <WebButton fontColor='red' isLoading={props?.showModel === false ? true : false} disabled={props?.showModel === false ? true : false} onClick={() => props?.toggle(!props?.showModel)}>
                        NO
                    </WebButton>
                </DialogActions>
            </Dialog>

        </div>
    )
}

export default DeleteDataModel
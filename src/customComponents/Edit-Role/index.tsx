import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { COLORS } from "src/AppConstants";
import WebButton from "src/componets/Button";

const EditStatusModel = (props: any) => {
  return (
    <div>
      <Dialog
        open={props.showModel}
        onClose={() => props.toggle(!props.showModel)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Are you Sure</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            You Want To {props.activeModelMsg} <strong>{props.roleName} </strong>Role

            Which has {props.activeUserCount} {props.activeUserCount?.length > 1 ? "Users" : "User"}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <WebButton fontColor='green' onClick={() => props.onClick()}>
            YES
          </WebButton>
          <WebButton fontColor='red' onClick={() => props.toggle(!props.showModel)}>
            NO
          </WebButton>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default EditStatusModel;

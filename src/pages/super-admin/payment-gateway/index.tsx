
import React, { useEffect, useState } from "react";
import { Box, Typography, Card, CardContent, Grid, Switch, TextField, FormControl, FormLabel, Button, Select } from "@mui/material";
import { Email, Layers, WorkspacePremium } from "@mui/icons-material";
import { Label18SemiBold } from "src/componets/typography";
import StripIcon from "src/componets/Icons/StripIcon";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import { Controller, useForm } from "react-hook-form";
import TccSingleFileUpload from "src/customComponents/Form-Elements/file-upload/singleFile-upload";
import PaypalIcon from "src/componets/Icons/Paypal";
import RazorPay from "src/componets/Icons/RazorPay";
import YocoIcon from "src/componets/Icons/Yocoicon";
import ThirdPartyIcon from "src/componets/Icons/ThirdPartyIcon";
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { replaceErrorString } from 'src/utils/helper'
import { error } from "console";
import { GET_GENERAL_SETTINGS, GET_GENERAL_SETTINGS_PAYMENT_GATEWAY, PAYMENT_GATEWAY_ADD } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { CircularProgress } from "@mui/material";
import AffirmLogoicon from "src/componets/Icons/AffirmLogoicon";
import StripeConfigCard from "./StripeCard";
import PaypalCard from "./PaypalCard";
import RazorPayCard from "./Razorpay";
import YocoCard from "./YocoCard";
import AffirmPayCard from "./AffirmCard";
import WebButton from "src/componets/Button";
import { COLORS } from "src/componets/consts";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";

const Stripeschema = yup.object().shape({
  stripe_public_key: yup.string().required('Public key is Required'),
  stripe_secret_key: yup.string().required('Secret Key is Required'),
  PaymentGatewayTitle: yup.string().required('PaymentGateway title is required'),
  stripe_script: yup.string().required('Web Hook is required')

});
const PaypalSchema = yup.object().shape({
  paypal_public_key: yup.string().required('Public key is requried'),
  paypal_secret_key: yup.string().required('Secret key is  requierd'),
  PaymentGatewayTitle: yup.string().required('PaymentGateway title is required'),
  paypal_script: yup.string().required('Web Hook is required')

})
const RazorPaySchema = yup.object().shape({
  razorpay_public_key: yup.string().required('Public key is requried'),
  razorpay_secret_key: yup.string().required('Secret key is  requierd'),
  PaymentGatewayTitle: yup.string().required('PaymentGateway title is required'),
  razorpay_script: yup.string().required('Web Hook is required')

})
const YocoSchema = yup.object().shape({
  yoco_public_key: yup.string().required('Public key is requried'),
  yoco_secret_key: yup.string().required('Secret key is  requierd'),
  PaymentGatewayTitle: yup.string().required('PaymentGateway title is required'),
  yoco_script: yup.string().required('Web Hook is required')
})
const AffirmSchema = yup.object().shape({
  affirm_public_key: yup.string().required('Public key is requried'),
  affirm_secret_key: yup.string().required('Secret key is  requierd'),
  PaymentGatewayTitle: yup.string().required('PaymentGateway title is required'),
  affirm_script: yup.string().required('Web Hook is required')
})
const PaymentGateway = () => {
  const { control: StripeControl, handleSubmit: handleStripeSubmit, setValue: setStripeValue, formState: { errors: stripeError } } = useForm({
    resolver: yupResolver(Stripeschema),
    defaultValues: {
      stripe_public_key: "",
      stripe_secret_key: "",
      PaymentGatewayTitle: "Stripe",
      stripe_script: ""
    },
  })
  const { control: PaypalControl, handleSubmit: handlePaypalSubmit, setValue: setPaypalValue, formState: { errors: paypalerrors } } = useForm({
    resolver: yupResolver(PaypalSchema),
    defaultValues: {
      paypal_public_key: "",
      paypal_secret_key: "",
      PaymentGatewayTitle: "Paypal",
      paypal_script: ""
    },
  })
  const { control: RazorPayControl, handleSubmit: handleRazorPaySubmit, setValue: setRazorPayalue, formState: { errors: RazorPayerrors } } = useForm({
    resolver: yupResolver(RazorPaySchema),
    defaultValues: {
      razorpay_public_key: "",
      razorpay_secret_key: "",
      PaymentGatewayTitle: "Razorpay",
      razorpay_script: ""
    },
  })
  const { control: YocoControl, handleSubmit: handleYocoSubmit, setValue: setYocovalue, formState: { errors: Yocoerrors } } = useForm({
    resolver: yupResolver(YocoSchema),
    defaultValues: {
      yoco_public_key: "",
      yoco_secret_key: "",
      PaymentGatewayTitle: "Yoco",
      yoco_script: ""
    },
  })
  const { control: AffirmControl, handleSubmit: AffirmonSubmit, setValue: setAffirmvalue, formState: { errors: Affirmerrors } } = useForm({
    resolver: yupResolver(AffirmSchema),
    defaultValues: {
      affirm_public_key: "",
      affirm_secret_key: "",
      PaymentGatewayTitle: "Affirm",
      affirm_script: ""
    },
  })
  const [stripeStatus, setStripStatus] = useState(false)
  const [paypalStatus, setPaypalStatus] = useState(false)
  const [razorPayStatus, setRazorpayStatus] = useState(false)
  const [yocoStatus, setYocoStatus] = useState(false)
  const [affirmStatus, setAffrimStatus] = useState(false)
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledEdit } = usePermissions(currentpath)
  const [loading, setLoading] = useState({
    stripe: false,
    paypal: false,
    razorpay: false,
    yoco: false,
    affirm: false
  })
  const [isLoading, setIsLoading] = useState(true)

  const onSubmit = async (gateway: string, data: any) => {
    setLoading((prev) => ({ ...prev, [gateway]: true }))
    const Payload = {
      stripe_status: Number(stripeStatus),
      "stripe_script": data.stripe_script,
      "stripe_public_key": data.stripe_public_key,
      "stripe_secret_key": data.stripe_secret_key,

    }
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message)
      }
      else {
        return toast.error(data.message);
      }

    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading((prev) => ({ ...prev, [gateway]: false }))
    }
  };
  const PaypalOnsubmit = async (gateway: string, data: any) => {
    setLoading((prev) => ({ ...prev, [gateway]: true }))
    const Payload = {
      paypal_status: Number(paypalStatus),
      paypal_script: data.paypal_script,
      paypal_public_key: data.paypal_public_key,
      paypal_secret_key: data.paypal_secret_key,

    }
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message)
      }
      else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading((prev) => ({ ...prev, [gateway]: false }))
    }
  }
  const RazorpayonSubmit = async (gateway: string, data: any) => {
    setLoading((prev) => ({ ...prev, [gateway]: true }))
    const Payload = {
      razorpay_status: Number(razorPayStatus),
      razorpay_script: data.razorpay_script,
      razorpay_public_key: data.razorpay_public_key,
      razorpay_secret_key: data.razorpay_secret_key,

    }
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message)
      }
      else {
        return toast.error(data.message);
      }

    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    setLoading((prev) => ({ ...prev, [gateway]: false }))
  }
  const YocoonSubmit = async (gateway: string, data: any) => {
    setLoading((prev) => ({ ...prev, [gateway]: true }))
    const Payload = {
      yoco_status: Number(yocoStatus),
      yoco_script: data.yoco_script,
      yoco_public_key: data.yoco_public_key,
      yoco_secret_key: data.yoco_secret_key,
    }
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message)
      }
      else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading((prev) => ({ ...prev, [gateway]: false }))
    }
  }
  const AffirmOnsubmit = async (gateway: string, data: any) => {
    setLoading((prev) => ({ ...prev, [gateway]: true }))
    const Payload = {
      affirm_status: Number(affirmStatus),
      affirm_public_key: data.affirm_public_key,
      affirm_secret_key: data.affirm_secret_key,
      affirm_script: data.affirm_script
    }
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message)
      }
      else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading((prev) => ({ ...prev, [gateway]: false }))
    }

  }
  const GetPaymentGatewayInfo = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS_PAYMENT_GATEWAY()
      const data = response.data
      if (response.code === 200 || response.code === "200") {
        setPaypalValue('paypal_public_key', data?.paypal_public_key)
        setPaypalValue('paypal_secret_key', data?.paypal_secret_key)
        setPaypalValue('paypal_script', data?.paypal_script)


        setStripeValue('stripe_public_key', data?.stripe_public_key)
        setStripeValue('stripe_secret_key', data?.stripe_secret_key)
        setStripeValue('stripe_script', data?.stripe_script)

        setRazorPayalue('razorpay_public_key', data?.razorpay_public_key)
        setRazorPayalue('razorpay_secret_key', data?.razorpay_secret_key)
        setRazorPayalue('razorpay_script', data?.razorpay_script)
        setYocovalue('yoco_public_key', data?.yoco_public_key);
        setYocovalue('yoco_secret_key', data?.yoco_secret_key);
        setYocovalue('yoco_script', data?.yoco_script);

        setAffirmvalue('affirm_public_key', data?.affirm_public_key)
        setAffirmvalue('affirm_secret_key', data?.affirm_secret_key)
        setAffirmvalue('affirm_script', data?.affirm_script)
        setAffrimStatus(Number(data?.affirm_status) === 1);
        setPaypalStatus(Number(data?.paypal_status) === 1);
        setStripStatus(Number(data?.stripe_status) === 1);
        setYocoStatus(Number(data?.yoco_status) === 1);
        setRazorpayStatus(Number(data?.razorpay_status) === 1);

        setTimeout(() => {
          setIsLoading(false)
        }, 1000);
      } else {
        return toast.error(data.message);
      }

    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }
  const updatePaymentStatus = async (Payload: any) => {
    try {
      const response = await PAYMENT_GATEWAY_ADD(Payload)
      if (response.code === 200 || response.code === "200") {
        GetPaymentGatewayInfo()
        toast.success(response.message)
      } else {
        GetPaymentGatewayInfo()

        return toast.error(response?.data?.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  useEffect(() => {
    GetPaymentGatewayInfo()
  }, [])

  return (
    <>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, margin: 3, flexWrap: 'wrap' }}>
        <ThirdPartyIcon />
        <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '16px', color: '#161616' }}>
          3rd Party

        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '15px', color: '#072957' }}>
          /
        </Typography>
        <Typography sx={{ fontWeight: 600, fontSize: '15px', color: '#072957' }}>
          Payment Gateway
        </Typography>
      </Box>
      <Grid item xs={12} sm={12} md={6} lg={6} >

        <Grid container spacing={2} sx={{ display: "flex", alignItems: "stretch" }}>
          <StripeConfigCard
            disabled={isDisabledEdit}
            stripeStatus={stripeStatus}
            setStripstatus={(e: any) => {
              updatePaymentStatus({ stripe_status: Number(e) })
            }}
            handleStripeSubmit={handleStripeSubmit}
            onSubmit={onSubmit}
            StripeControl={StripeControl}
            stripeError={stripeError}
            loading={loading}
          />
          <PaypalCard
            disabled={isDisabledEdit}
            paypalStatus={paypalStatus}
            setPaypalStatus={(e: any) => {
              updatePaymentStatus({ paypal_status: Number(e) })
            }}
            handlePaypalSubmit={handlePaypalSubmit}
            onSubmit={PaypalOnsubmit}
            PaypalControl={PaypalControl}
            paypalerrors={paypalerrors}
            loading={loading}
          />
          <RazorPayCard
            disabled={isDisabledEdit}
            razorPayStatus={razorPayStatus}
            setRazorpayStatus={(e: any) => {
              updatePaymentStatus({ razorpay_status: Number(e) })
            }}
            handleRazorPaySubmit={handleRazorPaySubmit}
            onSubmit={RazorpayonSubmit}
            RazorPayControl={RazorPayControl}
            RazorPayerrors={RazorPayerrors}
            loading={loading}
          />
          <YocoCard
            disabled={isDisabledEdit}
            yocoStatus={yocoStatus}
            setYocoStatus={(e: any) => {
              updatePaymentStatus({ yoco_status: Number(e) })
            }}
            handleYocoSubmit={handleYocoSubmit}
            onSubmit={YocoonSubmit}
            YocoControl={YocoControl}
            Yocoerrors={Yocoerrors}
            loading={loading}
          />
          <AffirmPayCard
            disabled={isDisabledEdit}
            affirmStatus={affirmStatus}
            setAffrimStatus={(e: any) => {
              updatePaymentStatus({ affirm_status: Number(e) })
            }}
            AffirmonSubmit={AffirmonSubmit}
            onSubmit={AffirmOnsubmit}
            AffirmControl={AffirmControl}
            Affirmerrors={Affirmerrors}
            loading={loading} />
        </Grid>
      </Grid>

    </>
  );
};

export default PaymentGateway;

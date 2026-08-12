import React, { useState } from 'react';
import { Box, Card, Typography, TextField, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, Switch, Button, Grid, InputAdornment, Checkbox } from '@mui/material';

const productTypes = [
  'Dynamic single product',
  'Variant single product',
  'Ring Configurator',
  'Three stone configurator',
  'Eternity band configurator',
  'Bracelet configurator',
  'Birthstone configurator',
];

export default function DiscountConfiguration() {
  const [active, setActive] = useState(true);
  const [method, setMethod] = useState('code');
  const [discountCode, setDiscountCode] = useState('');
  const [discountOn, setDiscountOn] = useState('product');
  const [productType, setProductType] = useState('Ring Configurator');
  const [selectBasedOn, setSelectBasedOn] = useState('price');
  const [minRange, setMinRange] = useState('11');
  const [maxRange, setMaxRange] = useState('18');
  const [discountType, setDiscountType] = useState('flat');
  const [discountAmount, setDiscountAmount] = useState('');
  const [usageLimitType, setUsageLimitType] = useState('perUser');
  const [usageLimit, setUsageLimit] = useState('');
  const [userSelection, setUserSelection] = useState('segment');
  const [segment, setSegment] = useState('Customer who haven\'t purchased');
  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);

  const generateRandomCode = () => {
    setDiscountCode(Math.random().toString(36).substring(2, 10).toUpperCase());
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, background: '#fafafd', minHeight: '100vh' }}>
      {/* Header Section */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 2, md: 4 } }}>
        <Typography variant="h5" fontWeight={700} sx={{ mr: 2 }}>
          DISCOUNT & OFFERS
        </Typography>
        <Typography variant="body2" color="primary" sx={{ mr: 2 }}>/ Add Discount</Typography>
        <Box sx={{ flex: 1 }} />
        <Typography variant="body2" sx={{ mr: 1 }}>Active</Typography>
        <Switch checked={active} onChange={() => setActive(!active)} color="primary" size="small" />
      </Box>

      {/* User Selection Section */}
      <Card sx={{ p: { xs: 2, md: 3 }, mb: { xs: 2, md: 3 }, borderRadius: 3, boxShadow: 0 }}>
        <FormLabel component="legend" sx={{ fontWeight: 600, mb: 2 }}>User Selection</FormLabel>
        <RadioGroup row value={userSelection} onChange={e => setUserSelection(e.target.value)} sx={{ mb: 2 }}>
          <FormControlLabel value="all" control={<Radio size="small" />} label="All users" />
          <FormControlLabel value="segment" control={<Radio size="small" />} label="Specific user segment" />
          <FormControlLabel value="specific" control={<Radio size="small" />} label="Specific user" />
        </RadioGroup>
        {userSelection === 'segment' && (
          <Box sx={{ mt: 2 }}>
            <FormLabel component="legend" sx={{ fontWeight: 500, mb: 1 }}>Select segment <span style={{ color: 'red' }}>*</span></FormLabel>
            <TextField
              select
              value={segment}
              onChange={e => setSegment(e.target.value)}
              fullWidth
              sx={{ maxWidth: 350 }}
              SelectProps={{ native: true }}
              size="small"
            >
              <option value="Customer who haven't purchased">Customer who haven't purchased</option>
              <option value="Customer who purchased">Customer who purchased</option>
              <option value="VIP customers">VIP customers</option>
              <option value="New users">New users</option>
            </TextField>
          </Box>
        )}
      </Card>

      {/* Discount Method Section */}
      <Card sx={{ p: { xs: 2, md: 4 }, mb: { xs: 2, md: 4 }, boxShadow: 1, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={600} mb={2}>Amount of products</Typography>
        <FormControl component="fieldset" sx={{ mb: 2 }}>
          <FormLabel component="legend">Method *</FormLabel>
          <RadioGroup row value={method} onChange={e => setMethod(e.target.value)}>
            <FormControlLabel value="code" control={<Radio size="small" />} label="Discount code" />
            <FormControlLabel value="auto" control={<Radio size="small" />} label="Automatic discount" />
          </RadioGroup>
        </FormControl>
        <Grid container alignItems="center" spacing={2} sx={{ mb: 1 }}>
          <Grid item xs={12} md={8}>
            <TextField
              label="Discount code *"
              fullWidth
              value={discountCode}
              onChange={e => setDiscountCode(e.target.value)}
              disabled={method !== 'code'}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Button variant="outlined" onClick={generateRandomCode} disabled={method !== 'code'} sx={{ mt: { xs: 2, md: 0 }, fontWeight: 500 }}>
              Generate random code
            </Button>
          </Grid>
        </Grid>
        <Typography variant="caption" color="text.secondary">User must enter code at time of checkout</Typography>
      </Card>

      {/* Discount On Section */}
      <Card sx={{ p: { xs: 2, md: 4 }, boxShadow: 1, borderRadius: 3, mb: { xs: 2, md: 4 } }}>
        <Typography variant="h6" fontWeight={600} mb={2}>Discount on</Typography>
        <FormControl component="fieldset" sx={{ mb: 2 }}>
          <RadioGroup row value={discountOn} onChange={e => setDiscountOn(e.target.value)}>
            <FormControlLabel value="product" control={<Radio size="small" />} label="Product type" />
            <FormControlLabel value="order" control={<Radio size="small" />} label="Order type" />
            <FormControlLabel value="b1g1" control={<Radio size="small" />} label="Buy 1 get 1" />
          </RadioGroup>
        </FormControl>
        <FormControl component="fieldset" sx={{ mb: 2 }}>
          <FormLabel component="legend">Select product type *</FormLabel>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {productTypes.map(type => (
              <Grid item xs={12} sm={6} md={3} key={type}>
                <FormControlLabel
                  value={type}
                  control={<Radio checked={productType === type} onChange={() => setProductType(type)} size="small" />}
                  label={type}
                />
              </Grid>
            ))}
          </Grid>
        </FormControl>
        <FormControl component="fieldset" sx={{ mb: 2 }}>
          <FormLabel component="legend">Select based on *</FormLabel>
          <RadioGroup row value={selectBasedOn} onChange={e => setSelectBasedOn(e.target.value)}>
            <FormControlLabel value="price" control={<Radio size="small" />} label="Price range" />
          </RadioGroup>
        </FormControl>
        <Grid container spacing={2} sx={{ mb: 1 }}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Min. range amount *"
              type="number"
              value={minRange}
              onChange={e => setMinRange(e.target.value)}
              InputProps={{ endAdornment: <Typography sx={{ ml: 1 }}>$</Typography> }}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Max. range amount *"
              type="number"
              value={maxRange}
              onChange={e => setMaxRange(e.target.value)}
              InputProps={{ endAdornment: <Typography sx={{ ml: 1 }}>$</Typography> }}
              fullWidth
              size="small"
            />
          </Grid>
        </Grid>
      </Card>

      {/* Discount Type Section */}
      <Card sx={{ p: { xs: 2, md: 3 }, my: { xs: 2, md: 3 }, borderRadius: 3, boxShadow: 0 }}>
        <FormControl component="fieldset">
          <FormLabel component="legend">Discount type</FormLabel>
          <RadioGroup row value={discountType} onChange={e => setDiscountType(e.target.value)}>
            <FormControlLabel value="flat" control={<Radio size="small" />} label="Flat" />
            <FormControlLabel value="percentage" control={<Radio size="small" />} label="Percentage (%)" />
          </RadioGroup>
        </FormControl>
        <TextField
          label="Enter discount amount *"
          type="number"
          value={discountAmount}
          onChange={e => setDiscountAmount(e.target.value)}
          InputProps={{ endAdornment: <InputAdornment position="end">$</InputAdornment> }}
          sx={{ mt: 2, maxWidth: 200 }}
          size="small"
        />
      </Card>

      {/* Usage Limit Section */}
      <Card sx={{ p: { xs: 2, md: 3 }, mb: { xs: 2, md: 3 }, borderRadius: 3, boxShadow: 0 }}>
        <FormLabel component="legend">Usage limit</FormLabel>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
          <FormControlLabel control={<Checkbox checked={usageLimitType === 'perUser'} onChange={() => setUsageLimitType('perUser')} size="small" />} label="Per user" />
          <FormControlLabel control={<Checkbox checked={usageLimitType === 'overall'} onChange={() => setUsageLimitType('overall')} size="small" />} label="Overall Usage" />
        </Box>
        <TextField
          label="Enter Limit *"
          type="number"
          value={usageLimit}
          onChange={e => setUsageLimit(e.target.value)}
          sx={{ maxWidth: 200 }}
          size="small"
        />
      </Card>

      {/* Duration Scheduler Section */}
      <Card sx={{ p: { xs: 2, md: 3 }, mb: { xs: 2, md: 3 }, borderRadius: 3, boxShadow: 0 }}>
        <Typography variant="h6" fontWeight={600} mb={2}>Duration Scheduler</Typography>
        <Grid container spacing={2} alignItems="center" sx={{ mb: 1 }}>
          <Grid item xs={12} md={6}>
            <FormLabel component="legend" sx={{ fontWeight: 500, mb: 1 }}>Starting date <span style={{ color: 'red' }}>*</span></FormLabel>
            <TextField
              type="date"
              value={startDate || ''}
              onChange={(e: any) => setStartDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              sx={{ mt: 1 }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormLabel component="legend" sx={{ fontWeight: 500, mb: 1 }}>Starting time <span style={{ color: 'red' }}>*</span></FormLabel>
            <TextField
              select
              value={startTime || ''}
              onChange={(e: any) => setStartTime(e.target.value)}
              fullWidth
              sx={{ mt: 1, maxWidth: 200 }}
              SelectProps={{ native: true }}
              size="small"
            >
              <option value="">Select time</option>
              <option value="12:00">12 PM</option>
              <option value="13:00">1 PM</option>
              <option value="14:00">2 PM</option>
              <option value="15:00">3 PM</option>
              <option value="16:00">4 PM</option>
              <option value="17:00">5 PM</option>
              <option value="18:00">6 PM</option>
            </TextField>
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
          <Typography variant="body2" color="primary" sx={{ cursor: 'pointer', mr: 2 }}>+ Add end date and time</Typography>
          <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
            <span style={{ verticalAlign: 'middle', marginRight: 4 }}>🗂️</span> Limit availability to <span style={{ fontWeight: 500 }}>particular weeks/days</span>
          </Typography>
        </Box>
      </Card>

    </Box>
  );
}

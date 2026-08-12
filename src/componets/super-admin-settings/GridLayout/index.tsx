import React, { useState } from 'react'
import { Box, Typography, Paper, Grid, Divider, Button } from '@mui/material'
import WebButton from 'src/componets/Button'

const gridList = [
  {
    label: 'Grid One',
    value: 'grid-1',
    description:
      'Lorem ipsum dolor sit amet consectetur adipisicing elit. Atque provident, unde facilis saepe ad laborum iusto, omnis dolore quae tempora repellendus tenetur perspiciatis sequi veritatis neque, temporibus magnam magni quidem!',
    image: '/images/setting/grid/grid-1.png'
  },
  {
    label: 'Grid Two',
    value: 'grid-2',
    description:
      'Lorem ipsum dolor sit amet consectetur adipisicing elit. Atque provident, unde facilis saepe ad laborum iusto, omnis dolore quae tempora repellendus tenetur perspiciatis sequi veritatis neque, temporibus magnam magni quidem!',
    image: '/images/setting/grid/grid-2.png'
  }
]

function GridSection() {
  const [selectedGrid, setSelectedGrid] = useState<string>()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {gridList.map((t, index) => (
        <>
          {' '}
          <Grid
            container
            spacing={1}
            sx={{ p: 2, minHeight: '170px', bgcolor: '#f7f8fa', display: 'flex', borderRadius: 1 }}
          >
            <Grid item xs={0.3}>
              <input
                type='radio'
                name='grid'
                value={t.value}
                checked={selectedGrid === t.value}
                onChange={e => setSelectedGrid(e.target.value)}
              />
            </Grid>
            <Grid item xs={3.7}>
              <Box>
                <Typography
                  variant='subtitle1'
                  sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                  onClick={() => setSelectedGrid(t.value)}
                >
                  {t.label}
                </Typography>
                <Typography variant='body2' color='textSecondary'>
                  {t.description}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={8}>
              <Paper
                variant='outlined'
                sx={{
                  textAlign: 'center',
                  border: '1px dashed #ccc',
                  bgcolor: '#fff',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <img src={t.image} alt='Logo' style={{ maxWidth: '100%', maxHeight: '100%' }} />
                </Box>
              </Paper>
            </Grid>
          </Grid>
          {index !== gridList.length - 1 && <Divider />}
        </>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <WebButton variant='contained' size='large'>
          Save
        </WebButton>
      </Box>
    </Box>
  )
}

export default GridSection

import React from 'react';
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Paper } from '@mui/material';

const ProductTable = ({ headers, rows }: any) => {

  return (
    <TableContainer
      component={Paper}
      sx={{
        '&::-webkit-scrollbar': { width: 4, height: 4 },
        '&::-webkit-scrollbar-track': { backgroundColor: 'white' },
        '&::-webkit-scrollbar-thumb': { backgroundColor: '#dcdcdc', borderRadius: 2 },
        maxHeight: 350
      }}
    >
      <Table stickyHeader aria-label='metal-table'>
        <TableHead>
          <TableRow>
            {headers?.map((header: any) => (
              <TableCell key={header} align='center' sx={{ minWidth: 150, backgroundColor: "#F5FAFF", border: 0 }}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row: any, index: any) => (
            <TableRow key={index}>
              {Object.values(row).map((cell: any, cellIndex: any) => (
                <TableCell key={cellIndex} align='center'>{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProductTable;

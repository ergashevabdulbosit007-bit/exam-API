
import {
  TableRow,
  TableCell,
  IconButton,
  Chip,
  Box,
  Typography,
} from '@mui/material'

import { Pencil, Trash2 } from 'lucide-react'

function OrderRow({
  order,
  courierName,
  courierPhone,
  statusLabel,
  statusColor,
  paymentLabel,
  t,
  onEdit,
  onDelete,
}) {
  return (
    <TableRow>
      <TableCell sx={{ color: 'white', borderColor: '#263449' }}>
        {order.customerName}
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {order.address}
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {Number(order.price).toLocaleString()} so‘m
      </TableCell>

      <TableCell sx={{ borderColor: '#263449' }}>
        <Chip
          size="small"
          color={statusColor}
          label={statusLabel}
        />
      </TableCell>

      <TableCell sx={{ borderColor: '#263449' }}>
        <Chip
          size="small"
          color={order.isPaid ? 'success' : 'warning'}
          label={paymentLabel}
        />
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {courierName ? (
          <Box>
            <Typography variant="body2">
              {courierName}
            </Typography>

            <Typography variant="caption" color="grey.400">
              {courierPhone || '—'}
            </Typography>
          </Box>
        ) : (
          t('unassigned')
        )}
      </TableCell>

      <TableCell
        sx={{
          borderColor: '#263449',
          whiteSpace: 'nowrap',
        }}
      >
        <IconButton
          onClick={() => onEdit(order)}
          sx={{ color: '#60a5fa' }}
        >
          <Pencil size={18} />
        </IconButton>

        <IconButton
          onClick={() => onDelete(order._id)}
          sx={{ color: '#f87171' }}
        >
          <Trash2 size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  )
}

export default OrderRow

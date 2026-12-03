import { TableRow, TableCell, IconButton } from '@mui/material'
import { Pencil, Trash2 } from 'lucide-react'

function CourierRow({ courier, onEdit, onDelete, t }) {
  return (
    <TableRow>
      <TableCell sx={{ color: '#f8fafc', borderColor: '#263449' }}>
        {courier.fullname}
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {courier.email}
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {courier.phone}
      </TableCell>

      <TableCell sx={{ color: '#cbd5e1', borderColor: '#263449' }}>
        {courier.vehicle}
      </TableCell>

      <TableCell sx={{ borderColor: '#263449' }}>
        <IconButton
          onClick={() => onEdit(courier)}
          sx={{ color: '#60a5fa' }}
          aria-label={t('editCourier')}
        >
          <Pencil size={18} />
        </IconButton>

        <IconButton
          onClick={() => onDelete(courier._id)}
          sx={{ color: '#f87171' }}
          aria-label={t('delete')}
        >
          <Trash2 size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  )
}

export default CourierRow

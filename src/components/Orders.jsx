
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  InputAdornment,
  CircularProgress,
} from '@mui/material'

import { Plus, Search } from 'lucide-react'

import OrderRow from './OrderRow'

import {
  getOrders,
  createOrder,
  updateOrder,
  deleteOrder,
} from '../api/orderService'

import { getCouriers } from '../api/courierService'

const emptyOrder = {
  customerName: '',
  address: '',
  price: '',
  status: 'pending',
  isPaid: false,
  courier: '',
}

function Orders() {
  const { t } = useTranslation()

  const [orders, setOrders] = useState([])
  const [couriers, setCouriers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [form, setForm] = useState(emptyOrder)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [deleteDialog, setDeleteDialog] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  const statuses = [
    { value: 'pending', label: t('pending') },
    { value: 'on_the_way', label: t('on_the_way') },
    { value: 'delivered', label: t('delivered') },
    { value: 'cancelled', label: t('cancelled') },
  ]

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [ordersData, couriersData] = await Promise.all([
        getOrders(),
        getCouriers(),
      ])

      setOrders(
        Array.isArray(ordersData)
          ? ordersData
          : ordersData.data || []
      )

      setCouriers(
        Array.isArray(couriersData)
          ? couriersData
          : couriersData.data || []
      )
    } catch (err) {
      setError(
        err.response?.data?.message || t('dataLoadError')
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const getCourier = (courier) => {
    if (!courier) return null

    if (typeof courier === 'object') {
      return courier
    }

    return couriers.find(
      (item) => item._id === courier
    ) || null
  }

  const getCourierName = (courier) => {
    return getCourier(courier)?.fullname || ''
  }

  const getCourierPhone = (courier) => {
    return getCourier(courier)?.phone || ''
  }

  const filteredOrders = orders.filter((order) => {
    const searchValue = search.toLowerCase().trim()

    const customerName =
      order.customerName?.toLowerCase() || ''

    const address =
      order.address?.toLowerCase() || ''

    const courierName =
      getCourierName(order.courier).toLowerCase()

    const courierPhone =
      getCourierPhone(order.courier).toLowerCase()

    const matchesSearch =
      customerName.includes(searchValue) ||
      address.includes(searchValue) ||
      courierName.includes(searchValue) ||
      courierPhone.includes(searchValue)

    const matchesStatus =
      statusFilter === 'all' ||
      order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const openAddDialog = () => {
    setEditingOrder(null)
    setForm(emptyOrder)
    setFormErrors({})
    setError('')
    setOpenDialog(true)
  }

  const openEditDialog = (order) => {
    setEditingOrder(order)

    setForm({
      customerName: order.customerName || '',
      address: order.address || '',
      price: order.price ?? '',
      status: order.status || 'pending',
      isPaid: Boolean(order.isPaid),
      courier:
        order.courier?._id ||
        order.courier ||
        '',
    })

    setFormErrors({})
    setError('')
    setOpenDialog(true)
  }

  const closeDialog = () => {
    setOpenDialog(false)
    setEditingOrder(null)
    setForm(emptyOrder)
    setFormErrors({})
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm({
      ...form,
      [name]: value,
    })

    setFormErrors({
      ...formErrors,
      [name]: '',
    })
  }

  const validateForm = () => {
    const errors = {}

    if (!form.customerName.trim()) {
      errors.customerName = t('fillRequired')
    }

    if (!form.address.trim()) {
      errors.address = t('fillRequired')
    }

    if (!form.price) {
      errors.price = t('fillRequired')
    } else if (
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      errors.price = t('invalidPrice')
    }

    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      setSaving(true)
      setError('')

      const orderData = {
        customerName: form.customerName.trim(),
        address: form.address.trim(),
        price: Number(form.price),
        status: form.status,
        isPaid: form.isPaid,
      }

      if (form.courier) {
        orderData.courier = form.courier
      }

      if (editingOrder) {
        await updateOrder(editingOrder._id, orderData)
      } else {
        await createOrder(orderData)
      }

      closeDialog()
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || t('orderSaveError')
      )
    } finally {
      setSaving(false)
    }
  }

  const openDeleteDialog = (id) => {
    setDeletingId(id)
    setDeleteDialog(true)
  }

  const closeDeleteDialog = () => {
    setDeleteDialog(false)
    setDeletingId(null)
  }

  const handleDelete = async () => {
    if (!deletingId) return

    try {
      setDeleting(true)
      setError('')

      await deleteOrder(deletingId)

      closeDeleteDialog()
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || t('orderDeleteError')
      )
    } finally {
      setDeleting(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      on_the_way: 'info',
      delivered: 'success',
      cancelled: 'error',
    }

    return colors[status] || 'default'
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          backgroundColor: '#111827',
          border: '1px solid #263449',
          borderRadius: 3,
          color: 'white',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Typography variant="h6" fontWeight={700}>
            {t('orders')}
          </Typography>

          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={openAddDialog}
            sx={{ textTransform: 'none' }}
          >
            {t('addOrder')}
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder={t('customerSearch')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#94a3b8" />
                </InputAdornment>
              ),
            }}
            sx={{
              maxWidth: { sm: 400 },
              '& .MuiInputBase-root': {
                color: 'white',
              },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>{t('status')}</InputLabel>

            <Select
              value={statusFilter}
              label={t('status')}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <MenuItem value="all">
                {t('allStatuses')}
              </MenuItem>

              {statuses.map((status) => (
                <MenuItem
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        {loading ? (
          <Stack alignItems="center" py={5}>
            <CircularProgress />
          </Stack>
        ) : filteredOrders.length === 0 ? (
          <Typography
            color="grey.400"
            textAlign="center"
            py={5}
          >
            {orders.length === 0
              ? t('noOrders')
              : t('noSearchResults')}
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {[
                    t('customer'),
                    t('address'),
                    t('price'),
                    t('status'),
                    t('payment'),
                    t('courier'),
                    t('actions'),
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        color: '#94a3b8',
                        fontWeight: 700,
                        borderColor: '#263449',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredOrders.map((order) => (
                  <OrderRow
                    key={order._id}
                    order={order}
                    courierName={getCourierName(order.courier)}
                    courierPhone={getCourierPhone(order.courier)}
                    statusLabel={
                      statuses.find(
                        (item) => item.value === order.status
                      )?.label || order.status
                    }
                    statusColor={getStatusColor(order.status)}
                    paymentLabel={
                      order.isPaid ? t('paid') : t('unpaid')
                    }
                    t={t}
                    onEdit={openEditDialog}
                    onDelete={openDeleteDialog}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog
        open={openDialog}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            backgroundColor: '#111827',
            color: 'white',
            border: '1px solid #263449',
          },
        }}
      >
        <DialogTitle>
          {editingOrder ? t('editOrder') : t('addOrder')}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={3} sx={{ pt: 2 }}>
            <TextField
              name="customerName"
              label={t('customerName')}
              value={form.customerName}
              onChange={handleChange}
              fullWidth
              required
              error={Boolean(formErrors.customerName)}
              helperText={formErrors.customerName}
            />

            <TextField
              name="address"
              label={t('address')}
              value={form.address}
              onChange={handleChange}
              fullWidth
              required
              error={Boolean(formErrors.address)}
              helperText={formErrors.address}
            />

            <TextField
              name="price"
              label={t('price')}
              type="number"
              value={form.price}
              onChange={handleChange}
              fullWidth
              required
              error={Boolean(formErrors.price)}
              helperText={formErrors.price}
            />

            <FormControl fullWidth>
              <InputLabel>{t('status')}</InputLabel>

              <Select
                name="status"
                value={form.status}
                label={t('status')}
                onChange={handleChange}
              >
                {statuses.map((status) => (
                  <MenuItem
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>{t('courier')}</InputLabel>

              <Select
                name="courier"
                value={form.courier}
                label={t('courier')}
                onChange={handleChange}
              >
                <MenuItem value="">
                  {t('unassigned')}
                </MenuItem>

                {couriers.map((courier) => (
                  <MenuItem
                    key={courier._id}
                    value={courier._id}
                  >
                    {courier.fullname}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={form.isPaid}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isPaid: event.target.checked,
                    })
                  }
                />
              }
              label={t('paymentCompleted')}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={closeDialog} color="inherit">
            {t('cancel')}
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? t('loading') : t('save')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteDialog}
        onClose={closeDeleteDialog}
        PaperProps={{
          sx: {
            backgroundColor: '#111827',
            color: 'white',
            border: '1px solid #263449',
          },
        }}
      >
        <DialogTitle>{t('delete')}</DialogTitle>

        <DialogContent>
          <Typography>
            {t('orderDeleteConfirm')}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={closeDeleteDialog}
            color="inherit"
            disabled={deleting}
          >
            {t('cancel')}
          </Button>

          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? t('loading') : t('delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Orders

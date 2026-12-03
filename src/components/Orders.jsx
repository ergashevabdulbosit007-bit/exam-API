
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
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
  IconButton,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
} from '@mui/material'

import { Plus, Pencil, Trash2, Search } from 'lucide-react'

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

  const getCourierName = (courier) => {
    if (!courier) return ''

    if (typeof courier === 'object') {
      return courier.fullname || ''
    }

    const found = couriers.find(
      (item) => item._id === courier
    )

    return found?.fullname || ''
  }

  const filteredOrders = orders.filter((order) => {
    const searchValue = search.toLowerCase().trim()

    const customerName =
      order.customerName?.toLowerCase() || ''

    const address =
      order.address?.toLowerCase() || ''

    const courierName =
      getCourierName(order.courier).toLowerCase()

    const matchesSearch =
      customerName.includes(searchValue) ||
      address.includes(searchValue) ||
      courierName.includes(searchValue)

    const matchesStatus =
      statusFilter === 'all' ||
      order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const openAddDialog = () => {
    setEditingOrder(null)
    setForm(emptyOrder)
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

    setError('')
    setOpenDialog(true)
  }

  const closeDialog = () => {
    setOpenDialog(false)
    setEditingOrder(null)
    setForm(emptyOrder)
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm({
      ...form,
      [name]: value,
    })
  }

  const handleSubmit = async () => {
    if (
      !form.customerName.trim() ||
      !form.address.trim() ||
      !form.price
    ) {
      setError(t('fillRequired'))
      return
    }

    if (
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      setError(t('invalidPrice'))
      return
    }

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

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      t('orderDeleteConfirm')
    )

    if (!confirmed) return

    try {
      setError('')
      await deleteOrder(id)
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || t('orderDeleteError')
      )
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-800 bg-[#111827] p-6">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-white">
          {t('orders')}
        </h3>

        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={openAddDialog}
          sx={{ textTransform: 'none' }}
        >
          {t('addOrder')}
        </Button>
      </div>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <div className="mb-5 flex flex-wrap gap-3">

        <TextField
          size="small"
          placeholder={t('customerSearch')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          InputProps={{
            startAdornment: (
              <Search size={18} className="mr-2" />
            ),
          }}
          sx={{
            minWidth: 240,
            input: { color: '#fff' },
          }}
        />

        <FormControl size="small" sx={{ minWidth: 170 }}>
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

      </div>

      {loading ? (
        <div className="py-10 text-center text-slate-400">
          {t('loading')}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-10 text-center text-slate-400">
          {orders.length === 0
            ? t('noOrders')
            : t('noSearchResults')}
        </div>
      ) : (

        <div className="overflow-x-auto">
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
                <TableRow key={order._id}>

                  <TableCell
                    sx={{
                      color: '#fff',
                      borderColor: '#263449',
                    }}
                  >
                    {order.customerName}
                  </TableCell>

                  <TableCell
                    sx={{
                      color: '#cbd5e1',
                      borderColor: '#263449',
                    }}
                  >
                    {order.address}
                  </TableCell>

                  <TableCell
                    sx={{
                      color: '#cbd5e1',
                      borderColor: '#263449',
                    }}
                  >
                    {Number(order.price).toLocaleString()} so‘m
                  </TableCell>

                  <TableCell
                    sx={{
                      color: '#cbd5e1',
                      borderColor: '#263449',
                    }}
                  >
                    {statuses.find(
                      (item) => item.value === order.status
                    )?.label || order.status}
                  </TableCell>

                  <TableCell
                    sx={{
                      color: order.isPaid
                        ? '#4ade80'
                        : '#fbbf24',
                      borderColor: '#263449',
                    }}
                  >
                    {order.isPaid
                      ? t('paid')
                      : t('unpaid')}
                  </TableCell>

                  <TableCell
                    sx={{
                      color: '#cbd5e1',
                      borderColor: '#263449',
                    }}
                  >
                    {getCourierName(order.courier) ||
                      t('unassigned')}
                  </TableCell>

                  <TableCell
                    sx={{
                      borderColor: '#263449',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <IconButton
                      onClick={() => openEditDialog(order)}
                      sx={{ color: '#60a5fa' }}
                    >
                      <Pencil size={18} />
                    </IconButton>

                    <IconButton
                      onClick={() => handleDelete(order._id)}
                      sx={{ color: '#f87171' }}
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </TableCell>

                </TableRow>
              ))}
            </TableBody>

          </Table>
        </div>
      )}

      <Dialog
        open={openDialog}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            backgroundColor: '#111827',
            color: '#fff',
            border: '1px solid #263449',
          },
        }}
      >

        <DialogTitle>
          {editingOrder
            ? t('editOrder')
            : t('addOrder')}
        </DialogTitle>

        <DialogContent>
          <div className="flex flex-col gap-4 pt-3">

            <TextField
              name="customerName"
              label={t('customerName')}
              value={form.customerName}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="address"
              label={t('address')}
              value={form.address}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="price"
              label={t('price')}
              type="number"
              value={form.price}
              onChange={handleChange}
              fullWidth
              required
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

          </div>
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
    </div>
  )
}

export default Orders

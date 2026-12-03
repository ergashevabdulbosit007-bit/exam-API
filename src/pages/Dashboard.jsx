
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Tabs,
  Tab,
  Box,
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
} from '@mui/material'

import { Users, ShoppingBag, Plus, Pencil, Trash2 } from 'lucide-react'

import {
  getCouriers,
  createCourier,
  updateCourier,
  deleteCourier,
} from '../api/courierService'

import LoadingState from '../components/LoadingState'
import Orders from '../components/Orders'

const emptyCourier = {
  fullname: '',
  email: '',
  phone: '',
  vehicle: '',
}

function Dashboard() {
  const [activeTab, setActiveTab] = useState('couriers')
  const [couriers, setCouriers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [editingCourier, setEditingCourier] = useState(null)
  const [form, setForm] = useState(emptyCourier)
  const [saving, setSaving] = useState(false)

  const { t } = useTranslation()

  const loadCouriers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCouriers()

      setCouriers(
        Array.isArray(data) ? data : data.data || []
      )
    } catch (err) {
      setError(err.response?.data?.message || t('networkError'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCouriers()
  }, [])

  const openAddDialog = () => {
    setEditingCourier(null)
    setForm(emptyCourier)
    setOpenDialog(true)
  }

  const openEditDialog = (courier) => {
    setEditingCourier(courier)

    setForm({
      fullname: courier.fullname || '',
      email: courier.email || '',
      phone: courier.phone || '',
      vehicle: courier.vehicle || '',
    })

    setOpenDialog(true)
  }

  const closeDialog = () => {
    setOpenDialog(false)
    setEditingCourier(null)
    setForm(emptyCourier)
  }

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async () => {
    if (
      !form.fullname.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.vehicle.trim()
    ) {
      setError(t('required'))
      return
    }

    try {
      setSaving(true)
      setError('')

      if (editingCourier) {
        await updateCourier(editingCourier._id, form)
      } else {
        await createCourier(form)
      }

      closeDialog()
      await loadCouriers()
    } catch (err) {
      setError(err.response?.data?.message || t('serverError'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(t('confirmDelete'))

    if (!confirmed) return

    try {
      setError('')
      await deleteCourier(id)
      await loadCouriers()
    } catch (err) {
      setError(err.response?.data?.message || t('serverError'))
    }
  }

  return (
    <div className="mt-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">
          {t('dashboard')}
        </h2>

        <p className="mt-2 text-sm text-slate-400">
  {t('manageDelivery')}
</p>
      </div>

      <Box sx={{ borderBottom: 1, borderColor: '#334155' }}>
        <Tabs
          value={activeTab}
          onChange={(event, value) => setActiveTab(value)}
          sx={{
            '& .MuiTab-root': {
              color: '#94a3b8',
              textTransform: 'none',
              fontWeight: 600,
            },
            '& .Mui-selected': {
              color: '#60a5fa !important',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#3b82f6',
            },
          }}
        >
          <Tab
            value="couriers"
            icon={<Users size={18} />}
            iconPosition="start"
            label={t('couriers')}
          />

          <Tab
            value="orders"
            icon={<ShoppingBag size={18} />}
            iconPosition="start"
            label={t('orders')}
          />
        </Tabs>
      </Box>

      {activeTab === 'couriers' && (
        <div className="mt-6 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-white">
              {t('couriers')}
            </h3>

            <Button
              variant="contained"
              startIcon={<Plus size={18} />}
              onClick={openAddDialog}
              sx={{ textTransform: 'none' }}
            >
              {t('addCourier')}
            </Button>
          </div>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <LoadingState
              loading={true}
              error=""
              empty={false}
            />
          ) : couriers.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              {t('noData')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    {[
                      t('fullname'),
                      t('email'),
                      t('phone'),
                      t('vehicle'),
                      t('actions'),
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          color: '#94a3b8',
                          fontWeight: 700,
                          borderColor: '#263449',
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {couriers.map((courier) => (
                    <TableRow key={courier._id}>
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
                          onClick={() => openEditDialog(courier)}
                          sx={{ color: '#60a5fa' }}
                        >
                          <Pencil size={18} />
                        </IconButton>

                        <IconButton
                          onClick={() => handleDelete(courier._id)}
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
        </div>
      )}

      {activeTab === 'orders' && <Orders />}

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
          {editingCourier ? t('editCourier') : t('addCourier')}
        </DialogTitle>

        <DialogContent>
          <div className="flex flex-col gap-4 pt-3">
            <TextField
              name="fullname"
              label={t('fullname')}
              value={form.fullname}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="email"
              label={t('email')}
              type="email"
              value={form.email}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="phone"
              label={t('phone')}
              value={form.phone}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="vehicle"
              label={t('vehicle')}
              value={form.vehicle}
              onChange={handleChange}
              fullWidth
              required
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

export default Dashboard

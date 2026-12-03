
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import CourierRow from '../components/CourierRow'
import Orders from '../components/Orders'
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
  TableContainer,
  Alert,
  Paper,
  Typography,
  Stack,
  CircularProgress,
} from '@mui/material'

import { Users, ShoppingBag, Plus } from 'lucide-react'

import {
  getCouriers,
  createCourier,
  updateCourier,
  deleteCourier,
} from '../api/courierService'


const emptyCourier = {
  fullname: '',
  email: '',
  phone: '',
  vehicle: '',
}

function Dashboard() {
  const { t } = useTranslation()

  const [activeTab, setActiveTab] = useState('couriers')
  const [couriers, setCouriers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [editingCourier, setEditingCourier] = useState(null)
  const [deletingCourier, setDeletingCourier] = useState(null)
  const [form, setForm] = useState(emptyCourier)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  const loadCouriers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCouriers()

      setCouriers(
        Array.isArray(data) ? data : data.data || []
      )
    } catch (err) {
      setError(
        err.response?.data?.message || t('networkError')
      )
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
    setFieldErrors({})
    setError('')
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

    setFieldErrors({})
    setError('')
    setOpenDialog(true)
  }

  const closeDialog = () => {
    setOpenDialog(false)
    setEditingCourier(null)
    setForm(emptyCourier)
    setFieldErrors({})
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm({
      ...form,
      [name]: value,
    })

    setFieldErrors({
      ...fieldErrors,
      [name]: '',
    })
  }

  const validateForm = () => {
    const errors = {}

    if (!form.fullname.trim()) {
      errors.fullname = t('required')
    }

    if (!form.email.trim()) {
      errors.email = t('required')
    }

    if (!form.phone.trim()) {
      errors.phone = t('required')
    }

    if (!form.vehicle.trim()) {
      errors.vehicle = t('required')
    }

    setFieldErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      setSaving(true)
      setError('')

      const courierData = {
        fullname: form.fullname.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        vehicle: form.vehicle.trim(),
      }

      if (editingCourier) {
        await updateCourier(editingCourier._id, courierData)
      } else {
        await createCourier(courierData)
      }

      closeDialog()
      await loadCouriers()
    } catch (err) {
      setError(
        err.response?.data?.message || t('serverError')
      )
    } finally {
      setSaving(false)
    }
  }

  const openCourierDeleteDialog = (id) => {
    setDeletingCourier(id)
    setOpenDeleteDialog(true)
  }

  const closeDeleteDialog = () => {
    setOpenDeleteDialog(false)
    setDeletingCourier(null)
  }

  const handleDelete = async () => {
    if (!deletingCourier) return

    try {
      setError('')
      setSaving(true)

      await deleteCourier(deletingCourier)

      closeDeleteDialog()
      await loadCouriers()
    } catch (err) {
      setError(
        err.response?.data?.message || t('serverError')
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="white">
          {t('dashboard')}
        </Typography>

        <Typography variant="body2" color="grey.400" sx={{ mt: 1 }}>
          {t('manageDelivery')}
        </Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: '#334155' }}>
        <Tabs
          value={activeTab}
          onChange={(event, value) => setActiveTab(value)}
          variant="scrollable"
          scrollButtons="auto"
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
        <Paper
          elevation={0}
          sx={{
            mt: 3,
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
              {t('couriers')}
            </Typography>

            <Button
              variant="contained"
              startIcon={<Plus size={18} />}
              onClick={openAddDialog}
              sx={{ textTransform: 'none' }}
            >
              {t('addCourier')}
            </Button>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Stack alignItems="center" py={5}>
              <CircularProgress />
            </Stack>
          ) : couriers.length === 0 ? (
            <Typography color="grey.400" textAlign="center" py={5}>
              {t('noData')}
            </Typography>
          ) : (
            <TableContainer>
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
                    <CourierRow
                      key={courier._id}
                      courier={courier}
                      onEdit={openEditDialog}
                      onDelete={openCourierDeleteDialog}
                      t={t}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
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
          <Stack spacing={3} sx={{ pt: 2 }}>
            <TextField
              name="fullname"
              label={t('fullname')}
              value={form.fullname}
              onChange={handleChange}
              error={Boolean(fieldErrors.fullname)}
              helperText={fieldErrors.fullname}
              fullWidth
              required
            />

            <TextField
              name="email"
              label={t('email')}
              type="email"
              value={form.email}
              onChange={handleChange}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              fullWidth
              required
            />

            <TextField
              name="phone"
              label={t('phone')}
              value={form.phone}
              onChange={handleChange}
              error={Boolean(fieldErrors.phone)}
              helperText={fieldErrors.phone}
              fullWidth
              required
            />

            <TextField
              name="vehicle"
              label={t('vehicle')}
              value={form.vehicle}
              onChange={handleChange}
              error={Boolean(fieldErrors.vehicle)}
              helperText={fieldErrors.vehicle}
              fullWidth
              required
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
        open={openDeleteDialog}
        onClose={closeDeleteDialog}
        PaperProps={{
          sx: {
            backgroundColor: '#111827',
            color: 'white',
            border: '1px solid #263449',
          },
        }}
      >
        <DialogTitle>{t('confirmDelete')}</DialogTitle>

        <DialogContent>
          <Typography color="grey.300">
            {t('confirmDelete')}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeDeleteDialog} color="inherit">
            {t('cancel')}
          </Button>

          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={saving}
          >
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Dashboard

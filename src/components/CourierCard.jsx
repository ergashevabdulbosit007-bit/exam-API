
import { Mail, Phone, Truck } from 'lucide-react'
import { Card, CardContent, Chip } from '@mui/material'

function CourierCard({ courier }) {
  return (
    <Card
      sx={{
        backgroundColor: '#111827',
        color: '#fff',
        border: '1px solid #263449',
        borderRadius: '14px',
      }}
    >
      <CardContent>
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
            <Truck size={24} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-white">
              {courier.fullname}
            </h3>

            <Chip
              label={courier.vehicle}
              size="small"
              sx={{
                mt: 0.5,
                color: '#60a5fa',
                backgroundColor: '#1e3a5f',
              }}
            />
          </div>
        </div>

        <div className="space-y-3 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <Mail size={17} className="text-blue-400" />
            <span className="break-all">{courier.email}</span>
          </div>

          <div className="flex items-center gap-2">
            <Phone size={17} className="text-blue-400" />
            <span>{courier.phone}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default CourierCard

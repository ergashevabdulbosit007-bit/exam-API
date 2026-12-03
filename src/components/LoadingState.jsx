
import { Alert, CircularProgress } from '@mui/material'
import { useTranslation } from 'react-i18next'

function LoadingState({ loading, error, empty }) {
  const { t } = useTranslation()

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <CircularProgress sx={{ color: '#3b82f6' }} />
      </div>
    )
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        {error}
      </Alert>
    )
  }

  if (empty) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#111827] py-16 text-center">
        <p className="text-slate-400">{t('noData')}</p>
      </div>
    )
  }

  return null
}

export default LoadingState

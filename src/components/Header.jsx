
import { useTranslation } from 'react-i18next'
import { Button } from '@mui/material'
import { Languages, Package, Truck } from 'lucide-react'

function Header() {
  const { t, i18n } = useTranslation()

  const changeLanguage = () => {
    const newLanguage = i18n.language === 'uz' ? 'en' : 'uz'

    i18n.changeLanguage(newLanguage)
    localStorage.setItem('language', newLanguage)
  }

  return (
    <header className="w-full border-b border-slate-800 bg-[#111827]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
            <Truck className="text-white" size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide text-white">
              Delivery<span className="text-blue-400">Pro</span>
            </h1>
            <p className="text-xs text-slate-400">
              {t('dashboard')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 sm:flex">
            <Package size={17} className="text-blue-400" />
            <span className="text-sm text-slate-300">
              Delivery Management
            </span>
          </div>

          <Button
            onClick={changeLanguage}
            variant="outlined"
            startIcon={<Languages size={18} />}
            sx={{
              color: '#fff',
              borderColor: '#334155',
              textTransform: 'none',
              borderRadius: '10px',
              '&:hover': {
                borderColor: '#3b82f6',
                backgroundColor: '#1e293b',
              },
            }}
          >
            {i18n.language === 'uz' ? 'UZ' : 'EN'}
          </Button>
        </div>

      </div>
    </header>
  )
}

export default Header

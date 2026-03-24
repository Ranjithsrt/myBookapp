import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from '@/locales/en/translation.json'
import ta from '@/locales/ta/translation.json'
import hi from '@/locales/hi/translation.json'
import te from '@/locales/te/translation.json'
import ml from '@/locales/ml/translation.json'

const saved = localStorage.getItem('bookstore_lang') || 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ta: { translation: ta },
    hi: { translation: hi },
    te: { translation: te },
    ml: { translation: ml }
  },
  lng: saved,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
})

export default i18n

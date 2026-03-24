import i18n from '@/lib/i18n'

export const useLanguage = () => ({
  language: i18n.language,
  setLanguage: async (code: string) => {
    localStorage.setItem('bookstore_lang', code)
    await i18n.changeLanguage(code)
  }
})

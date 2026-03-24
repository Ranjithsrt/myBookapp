import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Tabs } from '@/components/ui/tabs'
import { useTheme } from '@/hooks/useTheme'
import { useLanguage } from '@/hooks/useLanguage'
import api from '@/lib/axios'

const profileSchema = z.object({ name: z.string().min(2), phone: z.string().optional(), bio: z.string().optional() })
const passwordSchema = z.object({ currentPassword: z.string().min(6), newPassword: z.string().min(8), confirmPassword: z.string().min(8) }).refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords must match' })

export const SettingsPage = () => {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage } = useLanguage()

  const profileForm = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema) })
  const passForm = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <Tabs tabs={[
        {
          label: 'Profile',
          content: (
            <form className="space-y-3" onSubmit={profileForm.handleSubmit(async (v) => { await api.patch('/api/auth/me', v) })}>
              <div className="flex items-center gap-3"><div className="h-16 w-16 rounded-full border" /><button type="button" className="rounded border px-3 py-1 text-sm">Upload New Photo</button></div>
              <input {...profileForm.register('name')} className="h-10 w-full rounded-md border px-3" placeholder="Full Name" />
              <input value="verified@example.com" readOnly className="h-10 w-full rounded-md border px-3" />
              <input {...profileForm.register('phone')} className="h-10 w-full rounded-md border px-3" placeholder="Phone" />
              <textarea {...profileForm.register('bio')} className="min-h-28 w-full rounded-md border px-3 py-2" placeholder="Bio" />
              <button className="rounded-md bg-black px-4 py-2 text-white">Save Changes</button>
            </form>
          )
        },
        {
          label: 'Appearance',
          content: (
            <div className="space-y-3">
              <p className="font-semibold">Theme</p>
              <div className="flex gap-2">{(['light', 'dark', 'system'] as const).map((t) => <button key={t} className={`rounded border px-3 py-2 ${theme === t ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`} onClick={() => setTheme(t)}>{t}</button>)}</div>
              <p className="font-semibold">Font Size</p>
              <select className="h-10 rounded-md border px-3"><option>Normal</option><option>Large</option></select>
            </div>
          )
        },
        {
          label: 'Language',
          content: (
            <div className="space-y-3">
              <select value={language} onChange={(e) => void setLanguage(e.target.value)} className="h-10 rounded-md border px-3"><option value="en">English</option><option value="ta">Tamil</option><option value="hi">Hindi</option><option value="te">Telugu</option><option value="ml">Malayalam</option></select>
            </div>
          )
        },
        {
          label: 'Security',
          content: (
            <div className="space-y-4">
              <form className="space-y-2" onSubmit={passForm.handleSubmit(async (v) => { await api.post('/api/auth/reset-password', { token: 'session', password: v.newPassword }) })}>
                <input type="password" {...passForm.register('currentPassword')} className="h-10 w-full rounded-md border px-3" placeholder="Current Password" />
                <input type="password" {...passForm.register('newPassword')} className="h-10 w-full rounded-md border px-3" placeholder="New Password" />
                <input type="password" {...passForm.register('confirmPassword')} className="h-10 w-full rounded-md border px-3" placeholder="Confirm Password" />
                <button className="rounded-md bg-black px-4 py-2 text-white">Change Password</button>
              </form>
              <div className="rounded-lg border p-3"><p className="font-semibold">Active Sessions</p><ul className="mt-2 space-y-2 text-sm"><li className="flex items-center justify-between"><span>Chrome • India • Just now</span><button className="rounded border px-2 py-1 text-xs">Revoke</button></li></ul></div>
            </div>
          )
        },
        {
          label: 'Danger Zone',
          content: (
            <div className="rounded-lg border border-red-500/40 p-4">
              <p className="mb-2 font-semibold text-red-600">Delete Account</p>
              <input className="h-10 w-full rounded-md border px-3" placeholder="Type DELETE to confirm" />
              <button className="mt-2 rounded-md bg-red-600 px-4 py-2 text-white">Delete Account</button>
            </div>
          )
        }
      ]} />
    </div>
  )
}

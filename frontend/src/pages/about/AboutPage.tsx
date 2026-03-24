import { motion } from 'framer-motion'

const stats = [
  { label: 'Books', value: 120000 },
  { label: 'Authors', value: 8500 },
  { label: 'Customers', value: 500000 },
  { label: 'Years', value: 12 }
]

export const AboutPage = () => (
  <div className="space-y-10">
    <section className="rounded-2xl bg-gradient-to-br from-black to-neutral-800 p-8 text-white">
      <h1 className="text-4xl font-bold">Our Story</h1>
      <p className="mt-3 max-w-2xl text-white/80">We built BookStore to make reading more accessible, personal, and joyful for every generation.</p>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="rounded-xl border p-4"><p className="text-3xl font-bold">{s.value.toLocaleString()}</p><p className="text-sm text-black/70 dark:text-white/70">{s.label}</p></motion.div>)}
    </section>

    <section className="grid gap-4 md:grid-cols-2"><div className="rounded-xl border p-5"><h2 className="text-xl font-semibold">Mission</h2><p className="mt-2 text-sm">Deliver thoughtful books fast with trusted service and multilingual support.</p></div><div className="rounded-xl border p-5"><h2 className="text-xl font-semibold">Vision</h2><p className="mt-2 text-sm">Become the most loved digital bookstore in India and beyond.</p></div></section>

    <section><h2 className="mb-4 text-2xl font-bold">Team</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{['Aisha', 'Rahul', 'Maya', 'Kiran'].map((name) => <div key={name} className="rounded-xl border p-4"><div className="mb-3 h-20 w-20 rounded-full bg-black/10" /><p className="font-semibold">{name}</p><p className="text-xs text-black/70 dark:text-white/70">Product Team</p><p className="mt-2 text-sm">Passionate about reading, design, and customer trust.</p></div>)}</div></section>
  </div>
)

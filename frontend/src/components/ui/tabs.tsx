import { ReactNode, useState } from 'react'

export const Tabs = ({ tabs }: { tabs: { label: string; content: ReactNode }[] }) => {
  const [active, setActive] = useState(0)
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((tab, i) => (
          <button key={tab.label} className={`rounded-md px-3 py-2 text-sm ${active === i ? 'bg-black text-white dark:bg-white dark:text-black' : 'border border-black/15 dark:border-white/15'}`} onClick={() => setActive(i)}>
            {tab.label}
          </button>
        ))}
      </div>
      <div>{tabs[active]?.content}</div>
    </div>
  )
}

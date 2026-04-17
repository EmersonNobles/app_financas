import { Sidebar } from '@/components/layout/Sidebar'

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 md:p-8 p-4 pt-16 md:pt-8">
        {children}
      </main>
    </div>
  )
}

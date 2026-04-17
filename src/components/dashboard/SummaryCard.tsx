import { Card, CardContent } from '@/components/ui/card'
import { ReactNode } from 'react'

interface Props {
  title: string
  value: string
  icon: ReactNode
  valueColor?: string
  subtitle?: string
}

export function SummaryCard({ title, value, icon, valueColor = 'text-gray-900', subtitle }: Props) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className={`text-2xl font-bold mt-1 ${valueColor}`}>{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          </div>
          <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}

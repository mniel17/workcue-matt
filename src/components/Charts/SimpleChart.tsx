import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

interface SimpleChartProps {
  data: any // Accept any data format
  type?: 'bar' | 'line'
  height?: number
  options?: any // Chart.js-like options (ignored for Recharts)
}

export function SimpleChart({ data, type = 'bar', height = 300, options }: SimpleChartProps) {
  // Keep options to satisfy callers; not used by Recharts
  void options
  // Handle different data formats
  let chartData: any[] = []

  if (Array.isArray(data)) {
    // If it's already an array, use it directly
    chartData = data
  } else if (data && data.labels && data.datasets) {
    // If it's Chart.js format, convert to Recharts format
    chartData = data.labels.map((label: string, index: number) => {
      const item: any = { name: label }
      data.datasets.forEach((dataset: any) => {
        item[dataset.label] = dataset.data[index]
      })
      return item
    })
  } else {
    // Fallback: return empty chart
    chartData = []
  }

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No data available
      </div>
    )
  }

  if (type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
          <XAxis dataKey="name" stroke="rgba(148, 163, 184, 0.5)" />
          <YAxis stroke="rgba(148, 163, 184, 0.5)" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(5, 11, 26, 0.95)', 
              border: '1px solid rgba(34, 211, 238, 0.3)',
              borderRadius: '8px',
              color: '#f1f5f9'
            }}
          />
          {data.datasets?.map((dataset: any, index: number) => (
            <Line 
              key={index}
              type="monotone" 
              dataKey={dataset.label} 
              stroke={dataset.borderColor || `hsl(${index * 60}, 70%, 50%)`} 
              strokeWidth={2} 
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
        <XAxis dataKey="name" stroke="rgba(148, 163, 184, 0.5)" />
        <YAxis stroke="rgba(148, 163, 184, 0.5)" />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: 'rgba(5, 11, 26, 0.95)', 
            border: '1px solid rgba(34, 211, 238, 0.3)',
            borderRadius: '8px',
            color: '#f1f5f9'
          }}
        />
        {data.datasets?.map((dataset: any, index: number) => (
          <Bar 
            key={index}
            dataKey={dataset.label} 
            fill={dataset.backgroundColor || `hsl(${index * 60}, 70%, 50%)`} 
            name={dataset.label} 
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}


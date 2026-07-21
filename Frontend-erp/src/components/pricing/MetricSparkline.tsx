import { Line, LineChart, ResponsiveContainer } from 'recharts'

function MetricSparkline({ data, color = '#f8fafc' }: { data: number[]; color?: string }) {
  const points = data.map((value, index) => ({ name: index, value }))

  return (
    <div className="h-9 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MetricSparkline

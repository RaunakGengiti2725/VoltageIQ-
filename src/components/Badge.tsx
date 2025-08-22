type BadgeProps = {
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'gray'
  children: React.ReactNode
}

export default function Badge({ color = 'gray', children }: BadgeProps) {
  const palette: Record<string, string> = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-800/60 dark:text-gray-200',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${palette[color]}`}>
      {children}
    </span>
  )
}


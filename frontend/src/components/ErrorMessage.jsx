export default function ErrorMessage({ message, className = '' }) {
  if (!message) return null
  return (
    <div className={`bg-red-950 border border-red-800 text-red-400 px-4 py-3 rounded-lg ${className}`}>
      {message}
    </div>
  )
}

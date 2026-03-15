import { useState } from 'react'

export default function SearchBar({ value, onChange, placeholder = 'Search products...' }) {
  const [input, setInput] = useState(value || '')

  const handleSubmit = (e) => {
    e.preventDefault()
    onChange(input)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder={placeholder}
        className="input-field"
      />
      <button type="submit" className="btn-primary px-5 whitespace-nowrap">Search</button>
      {input && (
        <button
          type="button"
          onClick={() => { setInput(''); onChange('') }}
          className="btn-secondary px-3"
        >
          ✕
        </button>
      )}
    </form>
  )
}

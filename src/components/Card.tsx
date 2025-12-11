import type { PropsWithChildren } from 'react'

type CardProps = {
  title?: string
  className?: string
}

function Card({ title, className, children }: PropsWithChildren<CardProps>) {
  return (
    <div className={`rounded-xl bg-white p-4 shadow-sm border border-gray-100 ${className ?? ''}`}>
      {title && <h3 className="mb-3 text-base font-semibold text-gray-800">{title}</h3>}
      {children}
    </div>
  )
}

export default Card


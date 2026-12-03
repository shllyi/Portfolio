type ActionLinkProps = {
  href: string
  label: string
  hint: string
  dl?: boolean | string
  alt?: boolean
}

export function Act({ href, label, hint, dl, alt }: ActionLinkProps) {
  const cls = `act${alt ? ' alt' : ''}`
  if (!href) {
    return (
      <button type="button" className={cls} disabled title={hint}>
        {label}
      </button>
    )
  }
  const ext = href.startsWith('http')
  const downloadAttr = typeof dl === 'string' ? dl : dl ? true : undefined
  return (
    <a
      className={cls}
      href={href}
      download={downloadAttr}
      {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
    </a>
  )
}

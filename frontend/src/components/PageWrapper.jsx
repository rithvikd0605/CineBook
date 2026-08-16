export default function PageWrapper({ children, maxWidth = 1280 }) {
  return (
    <div style={{ maxWidth, margin: '0 auto', padding: '32px 24px', minHeight: 'calc(100vh - 64px)' }}>
      {children}
    </div>
  )
}

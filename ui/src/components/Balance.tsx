import { useState } from 'react'
import { useActiveAccount, useActiveWalletChain, useWalletBalance } from 'thirdweb/react'
import { client } from '../3rdweb'

export default function Balance({ isConnected }: { isConnected: boolean }) {
  const account = useActiveAccount()
  const chain = useActiveWalletChain()
  const address = account?.address

  const { data: balance, isLoading, isError, error, refetch } = useWalletBalance({
    client,
    chain: chain || undefined,
    address: address || undefined,
  })

  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'loading' | null, message: string | null }>({ type: null, message: null })

  const handleReadBalance = async () => {
    if (!isConnected || !address) {
      setStatus({ type: 'error', message: 'Wallet not connected' })
      return
    }
    
    if (!chain) {
      setStatus({ type: 'error', message: 'Chain not connected' })
      return
    }

    setStatus({ type: 'loading', message: 'Fetching balance...' })
    
    try {
      await refetch()
      if (balance) {
        const message = `Balance: ${balance.displayValue} ${balance.symbol}`
        console.log(message)
        setStatus({ type: 'success', message })
      } else if (isError) {
        const errorMessage = error?.message || 'Failed to fetch balance'
        setStatus({ type: 'error', message: errorMessage })
        console.warn('Error fetching balance:', error)
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Error reading balance'
      setStatus({ type: 'error', message: errorMessage })
      console.warn('Error reading balance:', error)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <button
        onClick={handleReadBalance}
        disabled={!isConnected || isLoading}
        style={{
          padding: '10px 16px',
          backgroundColor: isConnected && !isLoading ? '#4CAF50' : '#ccc',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: isConnected && !isLoading ? 'pointer' : 'not-allowed',
          fontSize: '14px',
          fontWeight: '500'
        }}
      >
        {isLoading ? 'Loading...' : 'Read Balance'}
      </button>
      {status.message && (
        <div style={{
          fontSize: '12px',
          padding: '8px',
          backgroundColor: 'white',
          borderRadius: '4px',
          color: status.type === 'success' ? '#4CAF50' : status.type === 'error' ? '#f44336' : '#FFC107'
        }}>
          {status.message}
        </div>
      )}
    </div>
  )
}


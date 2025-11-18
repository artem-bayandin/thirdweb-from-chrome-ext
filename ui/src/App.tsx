import { useState, useEffect } from 'react'
import { BrowserProvider, JsonRpcSigner } from 'ethers'
import { client } from './3rdweb'
import Balance from './components/Balance.tsx'
import Increment from './components/Increment.tsx'
import Decrement from './components/Decrement.tsx'
import ReadCounter from './components/ReadCounter.tsx'
import { 
  useConnect,
  useActiveAccount, 
  useActiveWallet,
  useActiveWalletChain,
  useActiveWalletConnectionStatus,
  useDisconnect
} from 'thirdweb/react'
import { inAppWallet, createWallet } from 'thirdweb/wallets'
import { defineChain } from 'thirdweb/chains'
import { createThirdwebEip1193Provider } from './utils/thirdwebProvider'

// Amoy testnet chain definition
const amoyChain = defineChain({
  id: 80002,
  rpc: 'https://rpc-amoy.polygon.technology',
})

// Initialize in-app wallet instance
const inAppWalletInstance = inAppWallet()

export default function App() {
  const [contractAddress, setContractAddress] = useState('0x669AdfAbFd880A86c042B14bCb16De193a91e2bc')
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null)

  const { connect, isConnecting, error: connectError } = useConnect()
  const account = useActiveAccount()
  const activeWallet = useActiveWallet()
  const chain = useActiveWalletChain()
  const connectionStatus = useActiveWalletConnectionStatus()
  const { disconnect } = useDisconnect()

  const isConnected = connectionStatus === 'connected'
  const address = account?.address

  console.log("connected to", account?.address)

  // Update signer when wallet/account changes
  useEffect(() => {
    const updateSigner = async () => {
      if (isConnected && account && chain) {
        try {
          // Create EIP1193 provider from Thirdweb account and chain
          const eip1193Provider = createThirdwebEip1193Provider(account, chain)
          const provider = new BrowserProvider(eip1193Provider)
          const signerInstance = await provider.getSigner()
          setSigner(signerInstance)
        } catch (error) {
          console.warn('Error creating signer from Thirdweb account:', error)
          setSigner(null)
        }
      } else {
        setSigner(null)
      }
    }
    updateSigner()
  }, [isConnected, account, chain])

  const handleConnect = async () => {
    try {
      await connect(async () => {
        // Create an external wallet (e.g., MetaMask)
        const externalWallet = createWallet("io.metamask")
        
        // Connect the external wallet first
        await externalWallet.connect({
          client,
          chain: amoyChain,
        })
        
        // Then connect in-app wallet using the external wallet strategy
        await inAppWalletInstance.connect({
          client,
          chain: amoyChain,
          strategy: "wallet",
          wallet: externalWallet,
        })
        
        return inAppWalletInstance
      })
    } catch (error) {
      console.warn('Error connecting wallet:', error)
    }
  }

  const handleDisconnect = async () => {
    try {
      if (activeWallet) {
        disconnect(activeWallet)
      }
      setSigner(null)
    } catch (error) {
      console.warn('Error disconnecting:', error)
    }
  }

  const handleSwitchNetwork = async () => {
    try {
      if (activeWallet) {
        await activeWallet.switchChain(amoyChain)
      }
    } catch (error) {
      console.warn('Error switching network:', error)
    }
  }

  return (
    <div style={{
      width: '350px',
      maxWidth: '350px',
      minWidth: '350px',
      height: '600px',
      maxHeight: '600px',
      minHeight: '600px',
      padding: '16px',
      boxSizing: 'border-box',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      <h1 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: 'bold' }}>
        Thirdweb Web3 Extension
      </h1>

      {/* Connect Wallet */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {!isConnected ? (
          <button
            onClick={handleConnect}
            disabled={isConnecting}
            style={{
              padding: '10px 16px',
              backgroundColor: isConnecting ? '#ccc' : '#3396FF',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: isConnecting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {isConnecting ? 'Connecting...' : 'Connect'}
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontSize: '14px', color: '#666' }}>
              Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
            </div>
            <button
              onClick={handleDisconnect}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Disconnect
            </button>
          </div>
        )}
        {connectError && (
          <div style={{
            fontSize: '12px',
            padding: '8px',
            backgroundColor: '#ffebee',
            borderRadius: '4px',
            color: '#f44336'
          }}>
            Connection error: {connectError.message}
          </div>
        )}
      </div>

      {/* Switch Network */}
      <button
        onClick={handleSwitchNetwork}
        disabled={!isConnected}
        style={{
          padding: '10px 16px',
          backgroundColor: isConnected ? '#9C27B0' : '#ccc',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: isConnected ? 'pointer' : 'not-allowed',
          fontSize: '14px',
          fontWeight: '500'
        }}
      >
        Network (now {chain?.id || 'N/A'}, needs 80002)
      </button>

      {/* Contract Address Input */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <label style={{ fontSize: '12px', fontWeight: '500', color: '#333' }}>
          Contract Address
        </label>
        <input
          type="text"
          value={contractAddress}
          onChange={(e) => setContractAddress(e.target.value)}
          placeholder="0x..."
          style={{
            padding: '8px',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: '12px',
            fontFamily: 'monospace'
          }}
        />
      </div>

      {/* Read Balance */}
      <Balance isConnected={isConnected} />

      {/* Read Counter */}
      <ReadCounter 
        contractAddress={contractAddress}
        signer={signer}
        isConnected={isConnected}
      />

      {/* Increment */}
      <Increment 
        contractAddress={contractAddress}
        signer={signer}
        isConnected={isConnected}
      />

      {/* Decrement */}
      <Decrement 
        contractAddress={contractAddress}
        signer={signer}
        isConnected={isConnected}
      />
    </div>
  )
}

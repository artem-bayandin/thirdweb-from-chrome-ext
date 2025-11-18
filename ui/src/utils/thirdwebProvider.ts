import type { Eip1193Provider } from 'ethers'
import type { Account } from 'thirdweb/wallets'
import type { Chain } from 'thirdweb/chains'

/**
 * Creates an EIP1193 provider adapter from a Thirdweb account and chain
 * This allows ethers.js to work with Thirdweb wallets in Chrome extensions
 */
export function createThirdwebEip1193Provider(
  account: Account,
  chain: Chain
): Eip1193Provider {
  const provider: Eip1193Provider = {
    async request({ method, params }) {
      switch (method) {
        case 'eth_accounts':
          return [account.address]

        case 'eth_requestAccounts':
          return [account.address]

        case 'eth_chainId':
          return `0x${chain.id.toString(16)}`

        case 'eth_sendTransaction':
          if (!params || !Array.isArray(params) || !params[0]) {
            throw new Error('Invalid transaction parameters')
          }
          const tx = params[0] as {
            from?: string
            to?: string
            value?: string
            data?: string
            gas?: string
            gasPrice?: string
            maxFeePerGas?: string
            maxPriorityFeePerGas?: string
            nonce?: string
          }

          // Convert transaction to Thirdweb format
          const thirdwebTx = {
            from: tx.from || account.address,
            to: tx.to as `0x${string}`,
            value: tx.value ? BigInt(tx.value) : undefined,
            data: tx.data as `0x${string}` | undefined,
            gas: tx.gas ? BigInt(tx.gas) : undefined,
            gasPrice: tx.gasPrice ? BigInt(tx.gasPrice) : undefined,
            maxFeePerGas: tx.maxFeePerGas ? BigInt(tx.maxFeePerGas) : undefined,
            maxPriorityFeePerGas: tx.maxPriorityFeePerGas
              ? BigInt(tx.maxPriorityFeePerGas)
              : undefined,
            nonce: tx.nonce ? Number(tx.nonce) : undefined,
            chainId: chain.id,
          }

          const result = await account.sendTransaction(thirdwebTx)
          return result.transactionHash

        case 'eth_sign':
          if (!params || !Array.isArray(params) || params.length < 2) {
            throw new Error('Invalid sign parameters')
          }
          const [address, message] = params as [string, string]
          if (address.toLowerCase() !== account.address.toLowerCase()) {
            throw new Error('Address mismatch')
          }
          const signature = await account.signMessage({
            message: message as `0x${string}`,
          })
          return signature

        case 'personal_sign':
          if (!params || !Array.isArray(params) || params.length < 2) {
            throw new Error('Invalid personal_sign parameters')
          }
          const [msg, addr] = params as [string, string]
          if (addr.toLowerCase() !== account.address.toLowerCase()) {
            throw new Error('Address mismatch')
          }
          // Convert message to hex if it's a string
          let messageHex: `0x${string}`
          if (msg.startsWith('0x')) {
            messageHex = msg as `0x${string}`
          } else {
            // Convert string to hex manually (browser-compatible)
            const encoder = new TextEncoder()
            const bytes = encoder.encode(msg)
            const hex = Array.from(bytes)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
            messageHex = `0x${hex}` as `0x${string}`
          }
          const personalSignature = await account.signMessage({
            message: messageHex,
          })
          return personalSignature

        case 'eth_signTypedData':
        case 'eth_signTypedData_v4':
          if (!params || !Array.isArray(params) || params.length < 2) {
            throw new Error('Invalid signTypedData parameters')
          }
          const [signerAddress, typedData] = params as [string, any]
          if (signerAddress.toLowerCase() !== account.address.toLowerCase()) {
            throw new Error('Address mismatch')
          }
          const typedSignature = await account.signTypedData(typedData)
          return typedSignature

        case 'eth_getBalance':
          if (!params || !Array.isArray(params) || !params[0]) {
            throw new Error('Invalid getBalance parameters')
          }
          // Use the chain's RPC URL to fetch balance
          const rpcUrl = chain.rpc
          const balanceResponse = await fetch(rpcUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'eth_getBalance',
              params: [params[0], params[1] || 'latest'],
              id: 1,
            }),
          })
          const balanceData = await balanceResponse.json()
          return balanceData.result

        case 'eth_call':
        case 'eth_estimateGas':
        case 'eth_getTransactionCount':
        case 'eth_getTransactionReceipt':
        case 'eth_getBlockByNumber':
        case 'eth_blockNumber':
          // Forward RPC calls to the chain's RPC endpoint
          const rpcUrlForCall = chain.rpc
          const rpcResponse = await fetch(rpcUrlForCall, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method,
              params: params || [],
              id: 1,
            }),
          })
          const rpcData = await rpcResponse.json()
          if (rpcData.error) {
            throw new Error(rpcData.error.message || 'RPC error')
          }
          return rpcData.result

        default:
          // For other methods, try to forward to RPC
          try {
            const rpcUrlDefault = chain.rpc
            const defaultResponse = await fetch(rpcUrlDefault, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                jsonrpc: '2.0',
                method,
                params: params || [],
                id: 1,
              }),
            })
            const defaultData = await defaultResponse.json()
            if (defaultData.error) {
              throw new Error(defaultData.error.message || 'RPC error')
            }
            return defaultData.result
          } catch (error) {
            throw new Error(`Unsupported method: ${method}`)
          }
      }
    },

    on(event: string, _handler: (...args: any[]) => void) {
      // Event listeners for chainChanged, accountsChanged, etc.
      // For now, we'll store listeners but not actively emit events
      // This is a basic implementation
      console.log('Event listener registered:', event)
    },

    removeListener(event: string, _handler: (...args: any[]) => void) {
      // Remove event listener
      console.log('Event listener removed:', event)
    },
  } as Eip1193Provider

  return provider
}


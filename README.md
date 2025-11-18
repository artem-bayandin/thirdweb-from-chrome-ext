# Hello, world

## What is this

The app is a POC sample of how to use ершквцуи inside a chrome extension. As a smart contract, a very simple contract with internal counter was deployed and veified to Amoy testnet at `0x669AdfAbFd880A86c042B14bCb16De193a91e2bc` ([amoy scan](https://amoy.polygonscan.com/address/0x669AdfAbFd880A86c042B14bCb16De193a91e2bc)). [Faucet link](https://faucet.stakepool.dev.br/amoy).

Prerequisites: hardhat needs keys, there are keys for localhost, and for Amoy network HH reads the key from .keys.json (which is not available) - you may copy-paste .keys.example.json or manually add a private key to hardhat.config.ts.

You also need some test tokens - visit faucet https://faucet.stakepool.dev.br/amoy 

Metamask extension 13.8.0 is used in browser

### Current state:

- moved from reown to thirdweb
- builds
- `ConnectButton` from `thirdweb/react` does not work
- `useConnect` hook does not work neither

### Issues:

#### Case 1: Doesn't connect

Seems to be the same issue as with reown.
`GET https://verify.walletconnect.org/v3/attestation?projectId=08c4b07e3ad25f1a27c14a4e8cecb6f0&origin=chrome-extension://ggfohfcapndmeahjgeagcgkgnjgkcode&id=4be3fc803729d01349b71a625c869db774c8a283265651dfad829812e75c4285&decryptedId=a4f588ec8c46cdbddbeabd6a16eed0d83c14238f3d95ac09986b78745bd9b279` fails with `400 Bad Request`


## How to

The project consists of two parts:
- smart contract sample in `/sol` folder
- UI side with react and thirdweb in `/ui` folder

### Setup smart contract

0. go to `/sol` folder: `cd sol`
1. install dependencies: `npm install`
2. compile smart contract: `npm run hcf`
3. [optional] if you wish, you may deploy it somewhere, or use `0x669AdfAbFd880A86c042B14bCb16De193a91e2bc` address on Amoy network
   - script to deploy, read, write: `./scripts-hh/do.ts`. To run it: `npx hardhat run scripts-hh/do.ts --network NETWORK_NAME`, where `NETWORK_NAME` currently might be `localhost` or `amoy`, as configured in `./hardhat.config.ts`
4. now you may reference `TestCounter` smart contract from UI referencing folder `/sol/hardhat/artifacts` or `types`

There are 3 smart contracts deployed on Amoy for you:
- `0x669AdfAbFd880A86c042B14bCb16De193a91e2bc` (verified),
- `0x4Dc134793D7987a1bbD948804529AeCAF7c197C6` (verified),
- `0xA7971197438fC51177440345e9A6Dad5b37BBA49` (not verified). Although it seems that contract verification does not matter.

### Setup UI

00. ? you need metamask app installed on your phone
0. go to `/ui` folder: `cd ui`
1. verify `...config.ts`:
   - ? projectId from thirdweb dashboard;
   - ?
   - `App.tsx` - contract address should be the address from smart contracts setup (now set);
   - definitely, smart contracts should be compiled, as ui needs types and artifacts.
2. `npm install`
3. `npm run build:dev` (you may also build without dev, as dev just does not minifies)
4. go to google chrome extensions page `chrome://extensions`, click `load unpacked`, and then select `dist` folder from `ui`

# BT Nhom 3 - GreenCampus Credit (ERC-20 tren Sepolia)

## Business Value

### Bai toan kinh doanh

Truong dai hoc muon khuyen khich sinh vien tham gia hanh vi ben vung: di xe dap, tai che, tiet kiem dien, su dung phuong tien cong cong. He thong diem thuong truyen thong thuong gap cac van de:

- Du lieu tap trung, kho audit va de bi sua doi.
- Diem thuong khong minh bach, sinh vien khong the tu kiem chung.
- Kho chuyen doi diem giua cac chuong trinh hoac doi tac trong campus.
- Bao cao ESG/CSR cho nha tai tro va ban quan ly bi cham.

### Giai phap ERC-20

`GreenCampus Credit (GCC)` la token ERC-20 dai dien cho diem thuong hanh vi xanh tren blockchain. Moi credit duoc mint khi sinh vien hoan thanh mot hanh dong ben vung va co the:

- Duoc chuyen cho ban be trong campus.
- Duoc doi (redeem) thanh uu dai nhu ca phe, voucher workshop, hoac qua tang campus.
- Duoc truy vet cong khai tren Sepolia Etherscan qua event `ParticipantRewarded` va `CreditsRedeemed`.

### Gia tri mang lai

| Stakeholder | Gia tri |
|---|---|
| Phong phat trien ben vung | Phat hanh thuong co kiem soat, gioi han `maxSupply`, bao cao `totalRewarded` / `totalRedeemed` |
| Sinh vien | Nhan thuong minh bach, tu chuyen credit, tu doi uu dai |
| Ban quan ly / nha tai tro | Du lieu on-chain de audit chuong trinh ESG |
| Doi tac campus | Co the tich hop token vao he thong uu dai trong tuong lai |

### Luong nghiep vu chinh

```text
1. Phong Sustainability deploy contract GCC len Sepolia
2. Operator reward sinh vien sau khi xac nhan hanh dong xanh
3. Sinh vien transfer GCC cho ban be (peer-to-peer)
4. Sinh vien redeem GCC de nhan uu dai (burn token)
5. Ban quan ly theo doi tong credit da phat hanh va da doi
```

## Muc tieu ky thuat

- Implement ERC-20 fungible token co logic nghiep vu thuc te.
- Compile va deploy smart contract len Sepolia testnet.
- Tuong tac voi token da deploy: reward, xem balance, redeem.

## Cau truc

Tat ca path trong README nay tinh tu root `nhom_3/`.

```text
nhom_3/
├─ bt_nhom_1/          # Bai tap nhom 1
├─ bt_nhom_2/          # Bai tap nhom 2
├─ bt_nhom_3/          # Bai tap nhom 3
└─ bt_nhom_4/          # ERC-20 DApp (git repo)
   ├─ contracts/
   │  └─ GreenCampusCredit.sol
   ├─ frontend/
   ├─ scripts/
   │  ├─ deploy.js
   │  └─ interact.js
   ├─ test/
   │  └─ GreenCampusCredit.test.js
   ├─ ECR20.sol
   ├─ hardhat.config.js
   ├─ package.json
   └─ .env.example
```

## Token

- Name: `GreenCampus Credit`
- Symbol: `GCC`
- Decimals: `18`
- Max supply: `1,000,000 GCC`
- Initial supply: `0` (chi mint khi sinh vien duoc thuong)
- Owner: Phong phat trien ben vung / sustainability office
- Chuc nang chinh:
  - `rewardParticipant(address, amount, actionType)` - tra thuong hanh vi xanh
  - `redeemCredits(amount, perk)` - doi uu dai, burn token
  - `transfer(...)` - chuyen credit giua sinh vien
- Don vi do luong tham chieu tren UI: **SepoliaETH**
- Ty gia demo quy doi: `1 GCC = 0.001 SepoliaETH`

## Cai dat

```bash
npm install
```

## Cau hinh Sepolia testnet

Tao file `.env` tu file mau:

```powershell
Copy-Item .env.example .env
```

Dien cac bien sau:

```text
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
SEPOLIA_PRIVATE_KEY=private_key_metamask_khong_co_0x
TOKEN_RECIPIENT_ADDRESS=dia_chi_vi_sinh_vien
TOKEN_REWARD_AMOUNT=50
REWARD_ACTION_TYPE=BIKE_TO_CAMPUS
TOKEN_REDEEM_AMOUNT=10
REDEEM_PERK=FREE_COFFEE
```

Luu y:

- Vi deploy can co SepoliaETH de tra gas.
- Khong commit hoac chia se file `.env`.
- MetaMask network: Sepolia, Chain ID `11155111`.

## Compile va test

```bash
npm run compile
npm run test
```

## Deploy len Sepolia

```bash
npm run deploy:sepolia
```

Sau khi deploy, thong tin contract duoc ghi vao:

```text
deployments/sepolia.json
deployments/GreenCampusCredit.abi.json
```

## Demo nghiep vu tren testnet

```bash
npm run interact:sepolia
```

Script nay se:

1. Reward sinh vien voi `TOKEN_REWARD_AMOUNT` GCC cho hanh dong `REWARD_ACTION_TYPE`.
2. Neu `TOKEN_RECIPIENT_ADDRESS` trung voi vi operator, demo them buoc redeem uu dai.
3. In `totalRewarded`, `totalRedeemed`, va circulating supply.

Vi du hanh dong xanh co the dung trong demo:

- `BIKE_TO_CAMPUS`
- `RECYCLING`
- `PUBLIC_TRANSPORT`
- `ENERGY_SAVING`

## Them token vao MetaMask

1. Mo MetaMask va chon Sepolia.
2. Import tokens.
3. Paste contract address trong `deployments/sepolia.json`.
4. MetaMask se hien symbol `GCC`, decimals `18`.

## File tham khao

`ECR20.sol` la phien ban ERC-20 viet thu cong theo interface `IERC20`, phu hop de hoc trong Remix. Contract chinh cua bai tap la `contracts/GreenCampusCredit.sol` vi co them logic nghiep vu reward/redeem.

## Deploy len Vercel

Production:

```text
https://frontend-eight-psi-22.vercel.app
```

Inspect:

```text
https://vercel.com/huongntt25614-5657s-projects/frontend/6oaYAkbiju8TPf8rvXkHyBYtaabx
```

Mo app, connect MetaMask tren Sepolia, reward/redeem/transfer GCC.

## Checklist nop bai

- Mo ta business value cua GCC trong bao cao nhom.
- Code contract `GreenCampusCredit.sol`.
- Anh/chung minh compile va test thanh cong.
- Anh/chung minh deploy thanh cong len Sepolia.
- Link Sepolia Etherscan cua contract.
- Anh/chung minh reward va redeem/redeem flow thanh cong.
- Giai thich ai la operator, ai la participant, va event nao dung de audit.

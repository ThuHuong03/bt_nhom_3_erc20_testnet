# DYNAMIC PROMPT: BUILD BLOCKCHAIN DAPP THEO MỤC ĐÍCH VÀ USER STORIES

> Tài liệu này không cố định project là ERC-20. User chỉ cần điền mục đích ứng dụng và các user stories vào phần **PROJECT INPUT**. Coding AI phải phân tích yêu cầu, chọn loại smart contract phù hợp, sau đó build hoàn chỉnh một Web3 application từ A đến Z.
>
> **Quy ước path:** mọi đường dẫn trong tài liệu này đều tính từ root `nhom_3/`.

---

# 1. Cách sử dụng nhanh

## Bước 1: Điền PROJECT INPUT

Tìm mục:

```text
PROJECT INPUT — USER ĐIỀN TẠI ĐÂY
```

Chỉ cần điền tối thiểu:

- Tên ứng dụng.
- Mục đích.
- User stories.

Các trường còn lại có thể để `AUTO`. AI phải tự đưa ra default hợp lý.

## Bước 2: Chọn chế độ reference

Nếu AI có quyền đọc source code mẫu:

```text
REFERENCE_MODE = USE_IF_AVAILABLE
REFERENCE_PROJECT_PATH = bt_nhom_4
```

Nếu không có source code mẫu:

```text
REFERENCE_MODE = NONE
```

Tài liệu này vẫn đủ thông tin để build project.

## Bước 3: Gửi toàn bộ file cho coding AI

Yêu cầu AI:

1. Phân tích yêu cầu trước.
2. Lập implementation plan cụ thể.
3. Build thật, không chỉ trả code mẫu.
4. Compile, test và build đến khi pass.
5. Không commit hoặc deploy nếu user chưa cho phép.

---

# 2. PROJECT INPUT — USER ĐIỀN TẠI ĐÂY

Copy block này, thay nội dung trong dấu `<...>`:

```yaml
PROJECT:
  name: "<Tên ứng dụng>"
  short_name: "<Tên ngắn, ví dụ: VoteChain>"
  purpose: |
    <Mô tả vấn đề ứng dụng cần giải quyết.
    Ví dụ: tạo hệ thống gây quỹ minh bạch, quản lý chứng chỉ,
    voting, loyalty points, escrow, supply chain, NFT ticket...>

USERS_AND_ROLES:
  - role: "<User/Admin/Creator/Buyer/Seller/Verifier/...>"
    description: "<Vai trò này là ai?>"

USER_STORIES:
  - id: "US01"
    actor: "<Role>"
    story: |
      As a <role>,
      I want to <hành động>,
      so that <giá trị nhận được>.
  - id: "US02"
    actor: "<Role>"
    story: |
      As a <role>,
      I want to <hành động>,
      so that <giá trị nhận được>.

CORE_RULES:
  - "<Quy tắc bắt buộc 1>"
  - "<Quy tắc bắt buộc 2>"

DATA_TO_STORE:
  on_chain: AUTO
  off_chain: AUTO

BLOCKCHAIN:
  network: "Sepolia"
  chain_id: 11155111
  asset_type: AUTO
  token_standard: AUTO

FRONTEND:
  pages: AUTO
  ui_style: "<Ví dụ: modern green, fintech dark, university blue>"
  language: "Vietnamese with common English Web3 terms"

SCOPE:
  must_have:
    - "Connect MetaMask"
    - "Correct network validation"
    - "Dashboard"
    - "Transaction status"
    - "Etherscan links"
  nice_to_have: []
  out_of_scope:
    - "Mainnet"
    - "Real money"
    - "Backend unless required by the user stories"

QUALITY:
  minimum_contract_tests: 8
  responsive_mobile: true
  include_readme: true
  include_deploy_script: true

REFERENCE:
  mode: "USE_IF_AVAILABLE"
  project_path: "bt_nhom_4"
```

---

# 3. Ví dụ PROJECT INPUT

Các ví dụ dưới đây chỉ minh họa cách nhập. Không được mặc định mọi ứng dụng là ERC-20.

## 3.1 Ví dụ A: Crowdfunding

```yaml
PROJECT:
  name: "Transparent Crowdfunding"
  short_name: "FundChain"
  purpose: |
    Cho phép creator tạo campaign gây quỹ trên Sepolia.
    Người đóng góp có thể theo dõi số tiền, deadline và kết quả on-chain.

USERS_AND_ROLES:
  - role: "Creator"
    description: "Người tạo campaign"
  - role: "Contributor"
    description: "Người đóng góp ETH"

USER_STORIES:
  - id: "US01"
    actor: "Creator"
    story: "As a Creator, I want to create a campaign with a target and deadline."
  - id: "US02"
    actor: "Contributor"
    story: "As a Contributor, I want to contribute ETH to an active campaign."
  - id: "US03"
    actor: "Creator"
    story: "As a Creator, I want to withdraw funds when the target is reached."
  - id: "US04"
    actor: "Contributor"
    story: "As a Contributor, I want a refund when a campaign fails."
```

AI phải chọn custom payable smart contract. Không cần ERC-20.

## 3.2 Ví dụ B: Certificate Verification

```yaml
PROJECT:
  name: "Blockchain Certificate Verification"
  short_name: "CertChain"
  purpose: |
    Trường học phát hành hash chứng chỉ on-chain.
    Nhà tuyển dụng kiểm tra chứng chỉ chưa bị thu hồi.

USERS_AND_ROLES:
  - role: "Issuer"
    description: "Admin được quyền phát hành và thu hồi"
  - role: "Student"
    description: "Chủ sở hữu chứng chỉ"
  - role: "Verifier"
    description: "Người kiểm tra chứng chỉ"

USER_STORIES:
  - id: "US01"
    actor: "Issuer"
    story: "As an Issuer, I want to issue a certificate hash for a student."
  - id: "US02"
    actor: "Verifier"
    story: "As a Verifier, I want to verify certificate status by certificate ID."
  - id: "US03"
    actor: "Issuer"
    story: "As an Issuer, I want to revoke an invalid certificate."
```

AI phải chọn registry smart contract. Không cần token.

## 3.3 Ví dụ C: Voting

```yaml
PROJECT:
  name: "Campus Voting DApp"
  short_name: "CampusVote"
  purpose: "Tổ chức voting minh bạch, mỗi wallet chỉ vote một lần."

USERS_AND_ROLES:
  - role: "Admin"
    description: "Tạo election và candidates"
  - role: "Voter"
    description: "Vote và xem kết quả"

USER_STORIES:
  - id: "US01"
    actor: "Admin"
    story: "As an Admin, I want to create an election with start and end time."
  - id: "US02"
    actor: "Voter"
    story: "As a Voter, I want to vote once during the active period."
  - id: "US03"
    actor: "Voter"
    story: "As a Voter, I want to view the result after voting closes."
```

AI phải chọn voting contract với election state và anti-double-vote.

## 3.4 Ví dụ D: Loyalty Token

```yaml
PROJECT:
  name: "Green Loyalty Point"
  short_name: "GreenPoint"
  purpose: "Admin thưởng điểm xanh, user transfer hoặc redeem điểm."

USER_STORIES:
  - id: "US01"
    actor: "Admin"
    story: "As an Admin, I want to mint reward tokens for users."
  - id: "US02"
    actor: "User"
    story: "As a User, I want to transfer reward tokens."
  - id: "US03"
    actor: "User"
    story: "As a User, I want to burn tokens to redeem a benefit."
```

AI có thể chọn ERC-20 + Ownable + Burnable.

---

# 4. Vai trò của reference project

Reference project chỉ được dùng để học **engineering patterns**, không phải để copy business logic.

## 4.1 Pattern được phép tham khảo

- Monorepo gồm Hardhat root và React/Vite frontend.
- Solidity + OpenZeppelin.
- Hardhat 3 ESM.
- `ethers.js` BrowserProvider cho MetaMask.
- Deploy script ghi deployment JSON.
- Deploy script export ABI và contract address sang frontend.
- Frontend hook quản lý wallet, contract, transaction và refresh.
- Unit test bằng Mocha/Chai.
- Sepolia network và Etherscan links.
- Vercel SPA rewrite.

## 4.2 Nội dung không được copy mặc định

- Tên GreenCampus Credit hoặc symbol GCC.
- Các campus perks.
- Demo claim 1000 token.
- Reward operator.
- Voucher model.
- ERC-20 nếu user story không cần token.
- Auto transaction khi connect wallet.
- UI hoặc business content cụ thể của reference project.

## 4.3 Khi reference không tồn tại

AI dùng baseline architecture trong tài liệu này:

```text
Frontend React/Vite
→ MetaMask
→ ethers.js
→ Smart Contract
→ Ethereum Sepolia
```

---

# 5. Quy trình phân tích bắt buộc của AI

Trước khi code, AI phải chuyển PROJECT INPUT thành một **Requirement Decision Record**.

## 5.1 Tóm tắt bài toán

Trả lời:

1. Ứng dụng giải quyết vấn đề gì?
2. Actor nào tham gia?
3. Giá trị nào cần được blockchain bảo đảm?
4. Dữ liệu nào thực sự cần on-chain?
5. Dữ liệu nào không nên lưu on-chain?

## 5.2 Chuyển user stories thành requirements

Tạo bảng:

| Story | Actor | Smart contract action | Frontend action | Validation | Expected result |
|---|---|---|---|---|---|

Mỗi story phải map đến:

- Function hoặc view function.
- Event cần emit.
- UI section hoặc page.
- Test case.

Không để story không có implementation.

## 5.3 Xác định invariants

Invariant là quy tắc không bao giờ được vi phạm.

Ví dụ:

### Crowdfunding

- Không withdraw trước deadline nếu chưa đạt target.
- Contributor chỉ refund số ETH chính họ đã gửi.
- Không withdraw hai lần.

### Voting

- Một wallet không vote hai lần trong cùng election.
- Không vote ngoài thời gian mở.
- Candidate không tồn tại thì không nhận vote.

### Certificate

- Certificate ID không trùng.
- Chỉ issuer được issue/revoke.
- Revoked certificate không còn valid.

### ERC-20 reward

- Non-admin không mint.
- Total supply không vượt max supply.
- User không transfer/burn vượt balance.

Mỗi invariant phải có unit test.

---

# 6. Decision matrix: chọn loại smart contract

AI dùng user stories để chọn, không hỏi user chọn ERC standard nếu có thể suy ra.

| Nhu cầu | Contract model |
|---|---|
| Điểm thưởng, currency, transferable balance | ERC-20 |
| Tài sản duy nhất, vé, chứng nhận sở hữu | ERC-721 |
| Nhiều loại item, game assets | ERC-1155 |
| Gây quỹ bằng ETH | Custom payable crowdfunding |
| Voting | Election registry + vote mapping |
| Chứng chỉ, hồ sơ, notarization | Hash registry |
| Escrow buyer/seller | Escrow state machine |
| Supply chain | Product registry + status transitions |
| Donation tracking | Payable donation ledger |
| Staking | Deposit/reward accounting contract |
| Marketplace | Listing + purchase contract |

## 6.1 Khi nào không cần token

Không dùng ERC-20 chỉ vì project là blockchain.

Không cần token nếu ứng dụng chỉ:

- Lưu hash.
- Verify data.
- Vote.
- Theo dõi trạng thái.
- Gây quỹ bằng native ETH.
- Quản lý quyền hoặc registry.

## 6.2 Khi nào dùng OpenZeppelin

Ưu tiên OpenZeppelin:

- `Ownable` cho một admin.
- `AccessControl` cho nhiều role.
- `Pausable` nếu có thao tác tài chính cần emergency stop.
- `ReentrancyGuard` cho function chuyển native ETH.
- ERC standards thay vì tự viết balance logic.

---

# 7. Quy tắc thiết kế dữ liệu on-chain

## 7.1 Nên lưu on-chain

- Ownership.
- Balances.
- Permission/roles.
- Transaction state.
- Hash xác minh.
- Aggregate totals.
- Critical timestamps.
- Status ảnh hưởng business rule.

## 7.2 Không nên lưu trực tiếp on-chain

- Password.
- Private key.
- Seed phrase.
- CCCD, email, số điện thoại dạng rõ.
- File ảnh/PDF lớn.
- Dữ liệu cá nhân không cần công khai.
- Nội dung dài có thể lưu IPFS rồi đưa hash/URI on-chain.

## 7.3 Định danh

Ưu tiên:

```solidity
uint256 id
bytes32 hash
address actor
```

Không dùng string làm mapping key nếu không cần thiết.

## 7.4 Tiền và decimals

- Native ETH dùng wei.
- ERC-20 dùng đơn vị nhỏ nhất.
- Frontend convert bằng `ethers.parseUnits`.
- Hiển thị bằng `ethers.formatUnits`.
- Không dùng floating point cho số tiền on-chain.

---

# 8. Smart contract design output bắt buộc

Sau requirement analysis, AI phải viết một Contract Design Specification.

## 8.1 Contract list

Ưu tiên một contract cho MVP.

Chỉ tách nhiều contract khi:

- Có nhiều domain độc lập.
- Cần factory tạo instance.
- Cần token contract và business contract riêng.

## 8.2 Với mỗi contract phải nêu

```text
Contract name
Purpose
Inheritance
Roles
State variables
Structs
Mappings
Enums
Events
Modifiers
Constructor
Write functions
View functions
Access control
Validation/revert conditions
State transitions
Security controls
```

## 8.3 Function table

| Function | Caller | Inputs | State change | Event | Revert cases |
|---|---|---|---|---|---|

## 8.4 Event rule

Mọi write action quan trọng phải emit event.

Event cần:

- Indexed ID.
- Indexed actor.
- Amount nếu có.
- Status hoặc metadata cần audit.

Không phụ thuộc hoàn toàn vào frontend local state.

---

# 9. Security requirements

Áp dụng theo tính chất project.

## 9.1 Access control

- Admin functions phải được bảo vệ on-chain.
- Ẩn button trên frontend không phải security.
- Một admin: `Ownable`.
- Nhiều role: `AccessControl`.

## 9.2 Native ETH transfer

Nếu contract nhận/chuyển ETH:

- Dùng `ReentrancyGuard`.
- Dùng checks-effects-interactions.
- Update state trước external call.
- Kiểm tra kết quả `call`.
- Có test reentrancy hoặc ít nhất test double-withdraw.

## 9.3 Input validation

Tối thiểu:

- Zero address.
- Amount bằng 0.
- ID không tồn tại.
- Duplicate action.
- Unauthorized caller.
- Invalid state transition.
- Time window.
- Insufficient balance.

## 9.4 Secrets

Không bao giờ:

- Hardcode private key.
- Gửi private key tới frontend.
- Commit `.env`.
- Yêu cầu user nhập seed phrase.

## 9.5 Testnet only

Default:

```text
Ethereum Sepolia
Chain ID 11155111
```

Không cấu hình mainnet nếu user không yêu cầu rõ.

---

# 10. Project structure generator

AI tạo cấu trúc dựa trên project, nhưng baseline là:

```text
<project-name>/
├─ contracts/
│  └─ <MainContract>.sol
├─ scripts/
│  └─ deploy.js
├─ test/
│  └─ <MainContract>.test.js
├─ deployments/
│  └─ sepolia.json
├─ frontend/
│  ├─ index.html
│  ├─ package.json
│  ├─ vite.config.js
│  ├─ vercel.json
│  └─ src/
│     ├─ main.jsx
│     ├─ App.jsx
│     ├─ styles.css
│     ├─ abi/
│     │  └─ <MainContract>.json
│     ├─ config/
│     │  └─ contracts.js
│     ├─ hooks/
│     │  └─ useDApp.js
│     └─ components/
├─ .env.example
├─ .gitignore
├─ hardhat.config.js
├─ package.json
└─ README.md
```

## 10.1 Khi nào tạo backend

Chỉ tạo backend nếu user stories cần:

- Authentication ngoài wallet.
- Private off-chain data.
- File upload.
- Email notification.
- Server-side indexing.
- Oracle service.

Nếu không, frontend gọi smart contract trực tiếp.

---

# 11. Baseline technology stack

Nếu user không chỉ định:

| Layer | Default |
|---|---|
| Smart contract | Solidity `^0.8.20` |
| Library | OpenZeppelin latest compatible |
| Tooling | Hardhat 3 ESM |
| Test | Mocha + Chai |
| Web3 | ethers.js 6 |
| Frontend | React + Vite |
| CSS | Plain CSS |
| Wallet | MetaMask |
| Network | Sepolia |
| Hosting | Vercel |

Không thêm framework không cần thiết.

---

# 12. Hardhat baseline

Root `package.json` cần:

```json
{
  "private": true,
  "type": "module",
  "scripts": {
    "compile": "hardhat compile",
    "test": "hardhat test mocha",
    "deploy:sepolia": "hardhat run scripts/deploy.js --network sepolia",
    "frontend": "npm run dev --prefix frontend",
    "frontend:build": "npm run build --prefix frontend"
  }
}
```

Dependencies được cài bằng package manager ở version mới nhất tương thích:

```powershell
npm install @openzeppelin/contracts
npm install -D hardhat @nomicfoundation/hardhat-ethers @nomicfoundation/hardhat-mocha chai mocha dotenv solc
```

Hardhat config phải:

- Dùng ESM.
- Load `.env`.
- Dùng optimizer 200 runs.
- Định nghĩa paths.
- Cấu hình Sepolia từ environment.
- Không log private key.

`.env.example`:

```text
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
SEPOLIA_PRIVATE_KEY=your_private_key_without_0x
```

---

# 13. Deployment pattern

Deploy script phải:

1. Lấy deployer.
2. Chuẩn bị constructor arguments từ PROJECT INPUT.
3. Deploy contract.
4. Chờ deployment.
5. Lấy chain ID và address.
6. Ghi `deployments/sepolia.json`.
7. Export ABI.
8. Generate frontend config.

Deployment JSON:

```json
{
  "network": "sepolia",
  "chainId": 11155111,
  "deployer": "0x...",
  "contracts": {
    "MainContract": "0x..."
  },
  "deployedAt": "ISO_DATE"
}
```

Frontend config:

```javascript
export const CONTRACTS = {
  chainId: 11155111,
  mainContractAddress: "0x...",
  nativeAssetSymbol: "SepoliaETH"
};
```

Nếu có nhiều contract, ghi tất cả address trong cùng config.

Không hardcode address trong component.

---

# 14. Test plan generator

AI phải tạo test từ:

1. User stories.
2. Invariants.
3. Access control.
4. Edge cases.

## 14.1 Test categories

### Deployment

- Constructor state.
- Owner/roles.
- Initial counters.

### Happy path

- Mỗi user story có ít nhất một test thành công.

### Permission

- Unauthorized actor bị từ chối.

### Validation

- Invalid address.
- Zero amount.
- Unknown ID.
- Duplicate action.

### State transitions

- Không nhảy state sai thứ tự.
- Không thực hiện action sau final state.

### Funds/token

- Balance trước/sau đúng.
- Total đúng.
- Không double-withdraw.
- Không vượt cap.

### Time

- Trước deadline.
- Sau deadline.

Chỉ áp dụng category liên quan.

## 14.2 Test quality

- Không viết helper nuốt assertion.
- Test description nói rõ business behavior.
- Không phụ thuộc Sepolia.
- Dùng Hardhat local in-process network.
- Mỗi test độc lập.

Acceptance:

```text
npm run compile
npm run test
```

Phải exit code 0.

---

# 15. Frontend generator

Frontend phải được sinh từ user stories, không từ contract ABI một cách máy móc.

## 15.1 Trang mặc định

Nếu application nhỏ:

```text
Single-page dashboard
```

Các section:

1. Hero/Project purpose.
2. Wallet connection.
3. Protocol statistics.
4. User position/data.
5. Action forms theo role.
6. Recent transaction result.
7. On-chain activity nếu cần.

## 15.2 Role-based UI

| Role | UI behavior |
|---|---|
| Public visitor | Xem public data |
| Connected user | Thực hiện user actions |
| Admin/Owner | Thấy admin actions |
| Verifier | Thấy verify form |
| Creator | Quản lý resource do mình tạo |

Frontend kiểm tra role để cải thiện UX. Smart contract vẫn phải kiểm tra lại.

## 15.3 Web3 hook baseline

Tạo `useDApp.js` quản lý:

```javascript
account
chainId
provider
signer
contracts
data
status
error
pendingAction
lastTransactionHash
```

Actions bắt buộc:

```javascript
connectWallet
switchToSepolia
refresh
```

Actions còn lại sinh từ user stories.

## 15.4 Connect MetaMask

```javascript
const browserProvider = new ethers.BrowserProvider(window.ethereum);
await browserProvider.send("eth_requestAccounts", []);
const signer = await browserProvider.getSigner();
const network = await browserProvider.getNetwork();
```

Kiểm tra:

```javascript
Number(network.chainId) === 11155111
```

Switch Sepolia:

```javascript
await window.ethereum.request({
  method: "wallet_switchEthereumChain",
  params: [{ chainId: "0xaa36a7" }]
});
```

## 15.5 Transaction runner

Mọi write action dùng helper:

```text
Validate input
→ Clear previous error
→ Set pending action
→ Request MetaMask signature
→ Save transaction hash
→ Await tx.wait()
→ Refresh state
→ Show success/error
→ Clear pending state
```

Không gửi transaction tự động trong `useEffect`.

## 15.6 Event listeners

Lắng nghe:

```javascript
accountsChanged
chainChanged
```

Cleanup listener khi unmount.

## 15.7 Etherscan

Transaction link:

```text
https://sepolia.etherscan.io/tx/<TX_HASH>
```

Contract link:

```text
https://sepolia.etherscan.io/address/<CONTRACT_ADDRESS>
```

---

# 16. UI generation rules

UI copy phải phản ánh mục đích user nhập.

Ví dụ:

- Crowdfunding: campaign, target, raised, deadline, contribute, refund.
- Voting: election, candidates, vote, result, voting period.
- Certificate: issue, verify, revoke, certificate status.
- Escrow: buyer, seller, deposit, release, refund.
- Loyalty: balance, reward, transfer, redeem.

Không để text “token”, “reward” nếu project không có token/reward.

## 16.1 Form rule

Mỗi write function phải có:

- Label rõ nghĩa.
- Input validation.
- Disabled state.
- Confirm nếu action không thể hoàn tác.
- Pending state.
- Success/error message.

## 16.2 Dashboard rule

Chỉ hiển thị số liệu có ý nghĩa với project.

Không tạo card chỉ để lấp giao diện.

## 16.3 Responsive

- Desktop grid.
- Mobile một cột.
- Address wrap.
- Button full-width trên mobile.

---

# 17. README generator

README phải được tạo theo project thực tế, gồm:

1. Project title.
2. Problem statement.
3. Actors và user stories.
4. Features.
5. Architecture.
6. Technology stack.
7. Project structure.
8. Smart contract design.
9. Function/event table.
10. Security design.
11. Install.
12. Compile/test.
13. Environment variables.
14. Deploy Sepolia.
15. Run frontend.
16. Manual test flow.
17. Known limitations.
18. Future development.

Không để README mô tả function không tồn tại.

---

# 18. Build workflow từ A đến Z

## Phase 1: Requirement analysis

1. Parse PROJECT INPUT.
2. Chuẩn hóa user stories.
3. Xác định actors.
4. Chọn contract model.
5. Chọn on-chain data.
6. Viết invariants.
7. Tạo traceability matrix.

## Phase 2: Project initialization

1. Tạo project directory.
2. Tạo root `package.json`.
3. Cài dependencies.
4. Tạo folders.
5. Tạo `.env.example` và `.gitignore`.

## Phase 3: Smart contract

1. Viết contract spec.
2. Implement state/events/access.
3. Implement write/view functions.
4. Compile.
5. Sửa warning/error.

## Phase 4: Tests

1. Viết tests từ user stories.
2. Viết invariant/edge tests.
3. Run tests.
4. Sửa contract hoặc test.
5. Lặp đến khi pass.

## Phase 5: Deployment automation

1. Viết deploy script.
2. Export deployment info.
3. Export ABI.
4. Generate frontend config.

## Phase 6: Frontend

1. Tạo React/Vite app.
2. Viết Web3 hook.
3. Viết wallet/network UI.
4. Viết dashboard.
5. Viết forms theo user stories.
6. Viết status/error/tx links.
7. Viết responsive CSS.

## Phase 7: Verification

1. Run contract tests.
2. Run frontend build.
3. Kiểm tra ABI/config.
4. Kiểm tra không có secret.
5. Rà soát acceptance criteria.

## Phase 8: Sepolia deployment

Chỉ thực hiện nếu user cho phép và có environment:

1. Deploy.
2. Ghi contract address.
3. Rebuild frontend.
4. Test MetaMask flow.
5. Kiểm tra Etherscan.

---

# 19. Acceptance criteria generator

AI phải tạo acceptance criteria riêng từ user stories.

Baseline:

## Contract

- [ ] Compile pass.
- [ ] Mỗi user story có function tương ứng.
- [ ] Access control đúng.
- [ ] Events đầy đủ.
- [ ] Invariants được bảo vệ.
- [ ] Minimum tests pass.

## Frontend

- [ ] Connect MetaMask.
- [ ] Wrong network được xử lý.
- [ ] Public data hiển thị đúng.
- [ ] Role-based actions đúng.
- [ ] Forms validate input.
- [ ] Transaction pending/success/error rõ ràng.
- [ ] Etherscan link hoạt động.
- [ ] Mobile responsive.

## Integration

- [ ] ABI khớp contract.
- [ ] Contract address đến từ generated config.
- [ ] `parseUnits`/`formatUnits` đúng.
- [ ] `tx.wait()` trước refresh.
- [ ] Không có automatic transaction.

## Documentation

- [ ] README khớp implementation.
- [ ] `.env.example` không có secret.
- [ ] Manual demo flow đầy đủ.

---

# 20. Dynamic master prompt dành cho coding AI

Copy toàn bộ prompt này và đặt PROJECT INPUT đã điền vào cuối.

```text
Bạn là senior Blockchain/Web3 full-stack engineer.

NHIỆM VỤ
Hãy đọc PROJECT INPUT do user cung cấp và build hoàn chỉnh một Blockchain DApp
phù hợp với mục đích và user stories đó. Không mặc định project là ERC-20.
Chỉ chọn ERC-20/ERC-721/custom contract khi requirement thực sự cần.

REFERENCE
- Nếu REFERENCE.mode = USE_IF_AVAILABLE và path tồn tại, khảo sát read-only project
  reference để học engineering patterns: Hardhat structure, deploy script, ABI sync,
  MetaMask hook, React layout, tests và Sepolia config.
- Không copy tên, business logic, token, perks, voucher hoặc UI content của reference
  nếu PROJECT INPUT không yêu cầu.
- Không đọc .env hoặc secrets.
- Nếu reference không tồn tại, tiếp tục bằng baseline trong prompt này; không được
  dừng hoặc yêu cầu reference.

GIAI ĐOẠN 1 — REQUIREMENT ANALYSIS
1. Tóm tắt purpose trong 3-5 câu.
2. Chuẩn hóa actors và user stories.
3. Tạo traceability table:
   Story → Contract function → Event → Frontend UI → Test.
4. Xác định dữ liệu on-chain/off-chain.
5. Chọn contract model bằng decision matrix:
   ERC-20, ERC-721, ERC-1155, registry, voting, crowdfunding, escrow,
   supply chain, staking hoặc custom state machine.
6. Giải thích ngắn vì sao lựa chọn đó phù hợp.
7. Liệt kê invariants và security risks.

GIAI ĐOẠN 2 — CONCRETE PLAN
Tạo một plan không có lựa chọn bỏ ngỏ. Plan phải ghi:
- Exact project structure.
- Contract list.
- Function/event/role list.
- Test cases.
- Frontend sections/pages.
- Deployment and verification steps.

GIAI ĐOẠN 3 — IMPLEMENTATION
- Thực sự tạo toàn bộ file, không chỉ đưa snippets.
- Default stack: Solidity ^0.8.20, OpenZeppelin, Hardhat 3 ESM,
  ethers.js 6, React/Vite, MetaMask, Sepolia.
- Không tạo backend nếu user stories không cần.
- Dùng OpenZeppelin cho standard/security modules.
- Mọi admin restriction phải nằm trong smart contract.
- Mọi write action quan trọng emit event.
- Không hardcode private key.
- Không yêu cầu private key trên frontend.
- Không tự gửi transaction khi connect wallet.
- Không dùng floating point cho token/ETH.

SMART CONTRACT QUALITY
- Validate zero address, zero amount, unknown ID, duplicate action,
  unauthorized caller, invalid state và time window khi liên quan.
- Contract chuyển ETH phải dùng ReentrancyGuard và checks-effects-interactions.
- Viết view functions đủ để frontend đọc state.
- Không lưu dữ liệu cá nhân hoặc file lớn on-chain.

TEST QUALITY
- Sinh tests từ mọi user story và invariant.
- Có deployment, happy path, permission, validation và edge cases.
- Tests chạy trên Hardhat local network.
- Không dùng helper có thể nuốt failed assertion.
- Chạy compile và tests đến khi exit code 0.

DEPLOYMENT
- Deploy script ghi deployments/sepolia.json.
- Export ABI sang frontend.
- Generate frontend contract config.
- Không hardcode address ở nhiều nơi.
- Không deploy Sepolia nếu user chưa cho phép hoặc thiếu environment.

FRONTEND
- UI text phải đúng domain trong PROJECT INPUT.
- Connect MetaMask bằng BrowserProvider.
- Kiểm tra Sepolia chain ID 11155111.
- Có switch network.
- Có dashboard và role-based forms từ user stories.
- Validate input trước transaction.
- Có pending, success, error và Etherscan links.
- Listen accountsChanged/chainChanged và cleanup.
- Responsive mobile.

VERIFICATION
1. Run contract compile.
2. Run unit tests.
3. Run frontend build.
4. Check ABI/config consistency.
5. Scan source for exposed secrets.
6. Compare implementation với từng user story.
7. Fix đến khi acceptance criteria đạt.

FINAL RESPONSE
Trả về:
- Requirement summary.
- Architecture chosen.
- Files created/changed.
- Contract API summary.
- Test result.
- Frontend build result.
- Commands để run local.
- Sepolia deployment steps.
- Known limitations.

Không commit/push/deploy nếu user chưa yêu cầu.
Không dừng ở plan nếu user đã yêu cầu build.

PROJECT INPUT:
<DÁN PROJECT INPUT ĐÃ ĐIỀN Ở ĐÂY>
```

---

# 21. Prompt hỏi user stories ngắn gọn

Nếu user chưa biết điền YAML, dùng prompt ngắn này:

```text
Tôi muốn build một Blockchain DApp.

Tên ứng dụng:
<điền tên>

Mục đích:
<ứng dụng giải quyết vấn đề gì>

Ai sẽ dùng:
<user/admin/buyer/seller/student/issuer/verifier/...>

User stories:
1. As a ..., I want to ..., so that ...
2. As a ..., I want to ..., so that ...
3. As a ..., I want to ..., so that ...

Dữ liệu cần minh bạch trên blockchain:
<điền hoặc AUTO>

Có token/NFT không:
<YES/NO/AUTO>

Giao diện mong muốn:
<màu sắc/phong cách hoặc AUTO>

Hãy phân tích và build project từ A đến Z theo Dynamic Blockchain DApp Prompt.
```

---

# 22. Definition of Done

Project hoàn thành khi:

```text
User purpose
→ User stories
→ Requirements
→ Contract model
→ Smart contract
→ Unit tests
→ Deploy automation
→ React frontend
→ MetaMask integration
→ Build verification
→ README
```

Mỗi user story phải truy vết được đến code và test.

AI không được:

- Ép mọi bài toán thành ERC-20.
- Copy business logic từ reference project.
- Tự thêm token khi không cần.
- Tự deploy mainnet.
- Tự gửi transaction.
- Lưu private key.
- Bỏ qua test/build.

AI phải tạo ứng dụng theo **mục đích do user nhập**, còn reference chỉ đóng vai trò mẫu kiến trúc và kỹ thuật.

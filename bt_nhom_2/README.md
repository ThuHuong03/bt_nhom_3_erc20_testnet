# BT Nhom 2 - Bitcoin Tamper

## Noi dung

Bai lam gom 2 phan dung Python 3.10+:

1. `bitcoin_pizza_tx.py`
   - Fetch Bitcoin Pizza transaction tu `mempool.space`.
   - Neu `mempool.space` timeout, fallback sang `blockstream.info`.
   - Parse input UTXO, output UTXO, script type, tong input, tong output va fee.

2. `stablecoin_reserve.py`
   - Cai dat Merkle Sum Tree Proof of Reserve.
   - Root commit ca `hash` va tong liability.
   - Tamper balance cua mot user va verify proof that bai.
   - Kiem tra insolvency khi liability moi lon hon reserve assets.

## Ghi chu theo tung yeu cau

### 1. Fetch and parse Bitcoin Pizza TX from mempool.space

File: `bitcoin_pizza_tx.py`

Script lay giao dich Bitcoin Pizza theo TXID:

```text
a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d
```

Mac dinh script thu `mempool.space` truoc vi dung yeu cau de bai. Neu API nay timeout hoac mang khong vao duoc, script tu dong fallback sang `blockstream.info` de van lay duoc du lieu public cua cung giao dich.

### 2. Decode all UTXO fields, script types, and fees

File: `bitcoin_pizza_tx.py`

Ham `parse_transaction()` tach cac truong quan trong:

- Input UTXO: `txid`, `vout`, `value_sats`, `script_type`, `address`.
- Output UTXO: `vout`, `value_sats`, `script_type`, `address`, `script_pubkey`.
- Tong input, tong output va phi giao dich.

Ket qua demo cho Bitcoin Pizza transaction:

```text
Inputs      : 131
Outputs     : 1
Input total : 10000.99000000 BTC
Output total: 10000.00000000 BTC
Fee         : 99000000 sats (0.99000000 BTC)
```

### 3. Implement stablecoin_reserve.py: Merkle Sum Tree PoR

File: `stablecoin_reserve.py`

Merkle Sum Tree khac Merkle Tree thuong o cho moi node co 2 thong tin:

- `hash`: cam ket tinh toan ven cua danh sach account.
- `total`: tong liability cua nhanh do.

Root cua cay vi vay cho phep cong bo ca root hash va tong liability. User co the dung proof rieng de kiem tra balance cua minh nam trong root ma khong can thay toan bo danh sach account.

### 4. Detect insolvency: tamper with a balance and verify failure

File: `stablecoin_reserve.py`

Demo sua balance cua `bob` tu `350` len `700`. Proof cu khong con hop le vi leaf hash thay doi, nen `verify_account_proof()` tra ve `False`.

Sau khi tamper, tong liability moi la:

```text
1000 - 350 + 700 = 1350
```

Trong khi reserve assets chi co `1000`, nen `is_solvent(1000, 1350)` tra ve `False`. Day la phan phat hien mat kha nang thanh toan.

## Cai dat

```powershell
python -m pip install -r requirements.txt
```

## Chay bai 1 va 2: Bitcoin Pizza TX

```powershell
python bitcoin_pizza_tx.py
```

Script se goi API:

```text
https://mempool.space/api/tx/a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d
```

Neu API chinh timeout, script tu dong thu API du phong:

```text
https://blockstream.info/api/tx/a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d
```

Ket qua in ra:

- TXID va block height.
- So input/output.
- Cac UTXO input da duoc spend.
- Cac UTXO output moi tao.
- Script type cua tung UTXO.
- Phi giao dich theo satoshi va BTC.

## Chay bai 3 va 4: Stablecoin Reserve

```powershell
python stablecoin_reserve.py
```

Demo tao danh sach liability cua user, tao Merkle Sum Tree, cong bo root hash va tong liability. Sau do sua balance cua `bob` tu `350` len `700`:

- Proof cu khong verify duoc voi balance bi sua.
- Tong liability moi cao hon reserve assets.
- Ham `is_solvent()` tra ve `False`.

## Chay test

```powershell
python -m pytest
```

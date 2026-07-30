import { useEffect, useState } from "react";
import { CONTRACTS } from "./config/contracts.js";
import { formatVoucherCode, getPerkById } from "./config/perks.js";
import { formatActivityTime } from "./hooks/activityHistory.js";
import {
  copyText,
  formatGccAsSepoliaEth,
  formatSepoliaEth,
  formatToken,
  formatTokenAsSepoliaEth,
  hasEnoughBalance,
  shortAddress,
  useGreenCampus,
} from "./hooks/useGreenCampus.js";

function ValueInSepoliaEth({ gccAmount }) {
  return (
    <span className="eth-value">
      ≈ {formatGccAsSepoliaEth(gccAmount)} {CONTRACTS.nativeAssetSymbol}
    </span>
  );
}

function TokenValueInSepoliaEth({ tokenAmount }) {
  return (
    <span className="eth-value">
      ≈ {formatTokenAsSepoliaEth(tokenAmount)} {CONTRACTS.nativeAssetSymbol}
    </span>
  );
}

export default function App() {
  const app = useGreenCampus();
  const [rewardForm, setRewardForm] = useState({
    participant: "",
    amount: "50",
    actionType: "BIKE_TO_CAMPUS",
  });
  const [redeemForm, setRedeemForm] = useState({
    perkId: "1",
  });
  const [verifyForm, setVerifyForm] = useState({
    voucherId: "",
  });
  const [transferForm, setTransferForm] = useState({
    recipient: "",
    amount: "5",
  });
  const [voucherTab, setVoucherTab] = useState("unused");

  useEffect(() => {
    if (!app.account) return;
    setRewardForm((current) => ({
      ...current,
      participant: current.participant || app.account,
    }));
  }, [app.account]);

  const selectedPerk = getPerkById(redeemForm.perkId);
  const canRedeem =
    selectedPerk && hasEnoughBalance(app.data.balance, selectedPerk.gccCost, app.tokenMeta.decimals);

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">BT Nhóm 3 - ERC-20 trên Sepolia</p>
        <h1>GreenCampus Credit</h1>
        <p>
          Token thưởng hành vi bền vững trong trường học. Giá trị GCC được quy đổi theo{" "}
          <strong>{CONTRACTS.nativeAssetSymbol}</strong> với tỷ giá demo: 1 GCC = {CONTRACTS.gccToSepoliaEthRate}{" "}
          {CONTRACTS.nativeAssetSymbol}.
        </p>
        <p className="demo-note">
          <strong>Chế độ demo:</strong> Ví mới kết nối sẽ tự động nhận <strong>{CONTRACTS.demoClaimAmount} GCC</strong>{" "}
          (mỗi ví một lần) để trải nghiệm đổi ưu đãi.
        </p>
      </header>

      <section className="card value-card">
        <h2>Giá trị kinh doanh</h2>
        <div className="value-grid">
          <article>
            <h3>Đơn vị đo lường</h3>
            <p>
              Mỗi credit GCC đều có giá trị quy đổi sang {CONTRACTS.nativeAssetSymbol}, giúp ban quản lý ngân sách thưởng
              ESG trên testnet.
            </p>
          </article>
          <article>
            <h3>Khuyến khích hành vi xanh</h3>
            <p>Phòng Sustainability mint GCC theo hành động cụ thể như tái chế hoặc phương tiện công cộng.</p>
          </article>
          <article>
            <h3>Linh hoạt cho sinh viên</h3>
            <p>Sinh viên chuyển GCC hoặc đổi ưu đãi với giá trị hiển thị bằng {CONTRACTS.nativeAssetSymbol}.</p>
          </article>
        </div>
      </section>

      <section className="card wallet-card">
        <div>
          <h2>MetaMask</h2>
          <p className="muted">
            Đơn vị đo lường: <strong>{CONTRACTS.nativeAssetSymbol}</strong>. Token loyalty: {app.tokenMeta.name} (
            {app.tokenMeta.symbol}).
          </p>
        </div>
        <div className="actions">
          {app.account ? (
            <>
              <span className="badge">Ví: {shortAddress(app.account)}</span>
              <span className="badge">
                {CONTRACTS.nativeAssetSymbol}: {formatSepoliaEth(app.data.nativeBalance)}
              </span>
              <span className={app.isCorrectNetwork ? "badge success" : "badge warning"}>
                Mạng: {app.chainId || "-"}
              </span>
              <button className="primary-outline" onClick={app.addTokenToMetaMask}>
                Import {app.tokenMeta.symbol} vào MetaMask
              </button>
              <button className="secondary" onClick={app.refresh}>
                Làm mới số dư
              </button>
            </>
          ) : (
            <button onClick={app.connectWallet}>Kết nối ví</button>
          )}
        </div>
      </section>

      {app.account && app.isCorrectNetwork && app.demoClaiming && (
        <div className="alert">Đang cấp {CONTRACTS.demoClaimAmount} GCC demo cho ví mới...</div>
      )}

      {app.account && app.isCorrectNetwork && (
        <section className="card balance-card">
          <div>
            <p className="eyebrow">Số dư GCC on-chain</p>
            <h2>
              {formatToken(app.data.balance)} {app.tokenMeta.symbol}
            </h2>
            <p className="muted">
              <TokenValueInSepoliaEth tokenAmount={app.data.balance} />
            </p>
          </div>
          <p className="muted">
            MetaMask không tự hiện token tùy chỉnh. Bấm <strong>Import GCC vào MetaMask</strong> để hiện trong tab Tokens.
          </p>
        </section>
      )}

      {app.account && app.isCorrectNetwork && (
        <section className="card import-card">
          <h2>Hiện GCC trong MetaMask</h2>
          <p className="muted">
            Số dư GCC đã có trên chain ({formatToken(app.data.balance)} {app.tokenMeta.symbol}), nhưng MetaMask chỉ hiện
            sau khi import token.
          </p>
          <dl className="import-details">
            <div>
              <dt>Hợp đồng token</dt>
              <dd>
                <code>{CONTRACTS.tokenAddress}</code>
                <button className="secondary" onClick={() => copyText(CONTRACTS.tokenAddress)}>
                  Sao chép địa chỉ
                </button>
              </dd>
            </div>
            <div>
              <dt>Ký hiệu / Số thập phân</dt>
              <dd>
                {app.tokenMeta.symbol} / {app.tokenMeta.decimals}
              </dd>
            </div>
          </dl>
          <div className="actions">
            <button onClick={app.addTokenToMetaMask}>Import GCC vào MetaMask</button>
          </div>
          <p className="muted">
            Hoặc thủ công: MetaMask &gt; Tokens &gt; Import tokens &gt; dán địa chỉ hợp đồng &gt; Thêm token.
          </p>
        </section>
      )}

      {app.account && app.isCorrectNetwork && (
        <div className="alert">
          Hợp đồng đang dùng: <strong>{CONTRACTS.tokenAddress}</strong>. Thưởng thành công sẽ tăng số dư ở mục &quot;Số dư
          GCC on-chain&quot;.
        </div>
      )}

      {!app.hasDeployedContract && (
        <div className="alert warning">
          Chưa có địa chỉ hợp đồng. Chạy <code>npm run deploy:sepolia</code> rồi cập nhật{" "}
          <code>frontend/src/config/contracts.js</code>.
        </div>
      )}
      {!app.isMetaMaskAvailable && <div className="alert error">Cần cài MetaMask.</div>}
      {app.account && !app.isCorrectNetwork && (
        <div className="alert warning">Hãy chuyển MetaMask sang Sepolia trước khi gửi giao dịch.</div>
      )}
      {app.status && <div className="alert">{app.status}</div>}
      {app.copyMessage && <div className="alert success">{app.copyMessage}</div>}
      {app.error && <div className="alert error">{app.error}</div>}

      <section className="grid two">
        <article className="card">
          <h2>Thống kê theo {CONTRACTS.nativeAssetSymbol}</h2>
          <dl className="stats">
            <div>
              <dt>Hợp đồng</dt>
              <dd>{shortAddress(CONTRACTS.tokenAddress)}</dd>
            </div>
            <div>
              <dt>Số dư GCC</dt>
              <dd>
                {formatToken(app.data.balance)} {app.tokenMeta.symbol}
                <br />
                <TokenValueInSepoliaEth tokenAmount={app.data.balance} />
              </dd>
            </div>
            <div>
              <dt>Lượng lưu hành</dt>
              <dd>
                {formatToken(app.data.totalSupply)} / {formatToken(app.data.maxSupply)} {app.tokenMeta.symbol}
                <br />
                <TokenValueInSepoliaEth tokenAmount={app.data.totalSupply} />
              </dd>
            </div>
            <div>
              <dt>Tổng đã thưởng</dt>
              <dd>
                {formatToken(app.data.totalRewarded)} {app.tokenMeta.symbol}
                <br />
                <TokenValueInSepoliaEth tokenAmount={app.data.totalRewarded} />
              </dd>
            </div>
            <div>
              <dt>Tổng đã đổi</dt>
              <dd>
                {formatToken(app.data.totalRedeemed)} {app.tokenMeta.symbol}
                <br />
                <TokenValueInSepoliaEth tokenAmount={app.data.totalRedeemed} />
              </dd>
            </div>
            <div>
              <dt>Tỷ giá quy đổi</dt>
              <dd>
                1 {app.tokenMeta.symbol} = {CONTRACTS.gccToSepoliaEthRate} {CONTRACTS.nativeAssetSymbol}
              </dd>
            </div>
          </dl>
        </article>

        <article className="card">
          <h2>Đổi ưu đãi</h2>
          <p className="muted">Chọn ưu đãi campus cố định. Sau khi đổi, sinh viên nhận mã voucher để đưa cho trường.</p>
          <label>
            Ưu đãi
            <select value={redeemForm.perkId} onChange={(e) => setRedeemForm({ perkId: e.target.value })}>
              {app.campusPerks.map((perk) => (
                <option key={perk.id} value={perk.id}>
                  {perk.title} - {perk.gccCost} GCC
                </option>
              ))}
            </select>
          </label>
          {selectedPerk && (
            <dl className="perk-preview">
              <div>
                <dt>Mã ưu đãi</dt>
                <dd>{selectedPerk.code}</dd>
              </div>
              <div>
                <dt>Chi phí</dt>
                <dd>
                  {selectedPerk.gccCost} GCC
                  <br />
                  <ValueInSepoliaEth gccAmount={selectedPerk.gccCost} />
                </dd>
              </div>
              <div>
                <dt>Nơi nhận</dt>
                <dd>{selectedPerk.location}</dd>
              </div>
            </dl>
          )}
          {!canRedeem && app.account && selectedPerk && (
            <p className="alert warning">
              Bạn đang có {formatToken(app.data.balance)} GCC. Ưu đãi này cần {selectedPerk.gccCost} GCC. Hãy nhận
              thêm GCC demo hoặc thưởng ở mục &quot;Thưởng sinh viên&quot;.
            </p>
          )}
          <button
            disabled={!app.account || !app.isCorrectNetwork || !app.hasDeployedContract || !canRedeem}
            onClick={() => app.redeemPerk(Number(redeemForm.perkId))}
          >
            Đổi và nhận voucher
          </button>
        </article>
      </section>

      {app.lastVoucher && !app.showHistory && (
        <div className="alert success">
          Voucher mới: <strong>{formatVoucherCode(app.lastVoucher.voucherId)}</strong>. Mở mục lịch sử bên dưới để sao chép
          và xem chi tiết.
        </div>
      )}

      {app.account && app.isCorrectNetwork && (
        <section className="card history-card">
          <button
            type="button"
            className="history-toggle"
            onClick={() => app.setShowHistory((open) => !open)}
            aria-expanded={app.showHistory}
          >
            <span>Lịch sử hoạt động &amp; Voucher</span>
            <span className="history-toggle-meta">
              {app.activities.length} hoạt động · {app.voucherHistory.unused.length} voucher chưa dùng
            </span>
            <span className="history-chevron">{app.showHistory ? "▲" : "▼"}</span>
          </button>

          {app.showHistory && (
            <div className="history-panel">
              <div className="history-section">
                <div className="history-section-head">
                  <h3>Hoạt động gần đây</h3>
                  <button className="secondary" type="button" onClick={app.refreshHistory} disabled={app.historyLoading}>
                    {app.historyLoading ? "Đang tải..." : "Tải lại"}
                  </button>
                </div>
                {app.historyLoading && app.activities.length === 0 ? (
                  <p className="muted">Đang tải lịch sử từ Sepolia...</p>
                ) : app.activities.length === 0 ? (
                  <p className="muted">Chưa có hoạt động nào với ví này.</p>
                ) : (
                  <ul className="activity-list">
                    {app.activities.map((item) => (
                      <li key={item.id} className={`activity-item activity-${item.type}`}>
                        <div>
                          <strong>{item.title}</strong>
                          <p className="muted">{item.detail}</p>
                          {item.counterparty && (
                            <p className="muted">Liên quan: {shortAddress(item.counterparty)}</p>
                          )}
                        </div>
                        <div className="activity-meta">
                          <span>{formatActivityTime(item.timestamp)}</span>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${item.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Giao dịch
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="history-section">
                <div className="history-tabs">
                  <button
                    type="button"
                    className={voucherTab === "unused" ? "tab active" : "tab"}
                    onClick={() => setVoucherTab("unused")}
                  >
                    Chưa dùng ({app.voucherHistory.unused.length})
                  </button>
                  <button
                    type="button"
                    className={voucherTab === "used" ? "tab active" : "tab"}
                    onClick={() => setVoucherTab("used")}
                  >
                    Đã dùng ({app.voucherHistory.used.length})
                  </button>
                </div>

                {(voucherTab === "unused" ? app.voucherHistory.unused : app.voucherHistory.used).length === 0 ? (
                  <p className="muted">
                    {voucherTab === "unused"
                      ? "Chưa có voucher chưa sử dụng."
                      : "Chưa có voucher đã sử dụng."}
                  </p>
                ) : (
                  <ul className="voucher-list">
                    {(voucherTab === "unused" ? app.voucherHistory.unused : app.voucherHistory.used).map((voucher) => (
                      <li key={voucher.voucherId} className="voucher-item">
                        <div>
                          <strong>{formatVoucherCode(voucher.voucherId)}</strong>
                          <p className="muted">{voucher.perkTitle}</p>
                          <p className="muted">
                            {formatToken(voucher.amount)} GCC · {formatActivityTime(voucher.redeemedAt)}
                          </p>
                        </div>
                        <button className="secondary" type="button" onClick={() => app.copyVoucher(voucher)}>
                          Sao chép voucher
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {app.data.isOwner && (
        <section className="card">
          <h2>Xác minh voucher (Phòng Sustainability)</h2>
          <p className="muted">Nhân viên trường nhập mã voucher để kiểm tra và đánh dấu đã đổi ưu đãi.</p>
          <label>
            Mã voucher ID
            <input
              value={verifyForm.voucherId}
              onChange={(e) => setVerifyForm({ voucherId: e.target.value })}
              placeholder="1"
            />
          </label>
          <div className="actions">
            <button onClick={() => app.verifyVoucher(verifyForm.voucherId)}>Kiểm tra voucher</button>
            <button onClick={() => app.markVoucherUsed(verifyForm.voucherId)}>Đánh dấu đã sử dụng</button>
          </div>
          {app.verifiedVoucher && (
            <p className="muted">
              Kết quả: {formatVoucherCode(app.verifiedVoucher.voucherId)} —{" "}
              {app.verifiedVoucher.used ? "Đã sử dụng" : "Chưa sử dụng"}. Xem chi tiết trong mục lịch sử.
            </p>
          )}
        </section>
      )}

      <section className="grid two">
        <article className="card">
          <h2>Thưởng sinh viên</h2>
          <p className="muted">Chỉ operator/owner mới thưởng được GCC. Để trống để thưởng chính ví đang kết nối.</p>
          <label>
            Địa chỉ sinh viên
            <input
              value={rewardForm.participant}
              onChange={(e) => setRewardForm({ ...rewardForm, participant: e.target.value })}
              placeholder={app.account || "0x..."}
            />
          </label>
          <label>
            Số GCC
            <input
              value={rewardForm.amount}
              onChange={(e) => setRewardForm({ ...rewardForm, amount: e.target.value })}
            />
            <ValueInSepoliaEth gccAmount={rewardForm.amount} />
          </label>
          <label>
            Hành động xanh
            <select
              value={rewardForm.actionType}
              onChange={(e) => setRewardForm({ ...rewardForm, actionType: e.target.value })}
            >
              <option value="BIKE_TO_CAMPUS">Đạp xe đến trường</option>
              <option value="RECYCLING">Tái chế</option>
              <option value="PUBLIC_TRANSPORT">Phương tiện công cộng</option>
              <option value="ENERGY_SAVING">Tiết kiệm năng lượng</option>
            </select>
          </label>
          <button
            disabled={!app.account || !app.isCorrectNetwork || !app.hasDeployedContract || !app.data.isOwner}
            onClick={() =>
              app.rewardParticipant(rewardForm.participant, rewardForm.amount, rewardForm.actionType)
            }
          >
            Thưởng sinh viên
          </button>
        </article>

        <article className="card">
          <h2>Chuyển GCC</h2>
          <p className="muted">Chuyển credit cho bạn. Phí gas trả bằng {CONTRACTS.nativeAssetSymbol}.</p>
          <label>
            Người nhận
            <input
              value={transferForm.recipient}
              onChange={(e) => setTransferForm({ ...transferForm, recipient: e.target.value })}
              placeholder="0x..."
            />
          </label>
          <label>
            Số GCC
            <input
              value={transferForm.amount}
              onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
            />
            <ValueInSepoliaEth gccAmount={transferForm.amount} />
          </label>
          <button
            disabled={!app.account || !app.isCorrectNetwork || !app.hasDeployedContract}
            onClick={() => app.transferCredits(transferForm.recipient, transferForm.amount)}
          >
            Chuyển GCC
          </button>
        </article>
      </section>
    </main>
  );
}

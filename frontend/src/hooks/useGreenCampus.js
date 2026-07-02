import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ethers } from "ethers";
import tokenAbi from "../abi/GreenCampusCredit.json";
import { CONTRACTS } from "../config/contracts.js";
import { CAMPUS_PERKS, formatVoucherCode } from "../config/perks.js";
import { buildVoucherCopyText, loadAccountHistory } from "./activityHistory.js";

const ZERO = 0n;
const TOKEN_ADDED_KEY = `gcc-token-added:${CONTRACTS.tokenAddress.toLowerCase()}`;
const PUBLIC_RPC = "https://ethereum-sepolia-rpc.publicnode.com";
const AUTO_REFRESH_MS = 5000;

export function useGreenCampus() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [data, setData] = useState(defaultData());
  const [tokenMeta, setTokenMeta] = useState(defaultTokenMeta());
  const [tokenAdded, setTokenAdded] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(TOKEN_ADDED_KEY) === "true";
  });
  const [lastVoucher, setLastVoucher] = useState(null);
  const [verifiedVoucher, setVerifiedVoucher] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activities, setActivities] = useState([]);
  const [voucherHistory, setVoucherHistory] = useState({ unused: [], used: [], all: [] });
  const [copyMessage, setCopyMessage] = useState("");
  const [demoClaiming, setDemoClaiming] = useState(false);
  const demoClaimAttemptedRef = useRef(false);

  const isMetaMaskAvailable = typeof window !== "undefined" && Boolean(window.ethereum);
  const hasDeployedContract = CONTRACTS.tokenAddress !== "0x0000000000000000000000000000000000000000";

  const publicProvider = useMemo(() => {
    if (!hasDeployedContract) return null;
    return new ethers.JsonRpcProvider(PUBLIC_RPC);
  }, [hasDeployedContract]);

  const readOnlyToken = useMemo(() => {
    const activeProvider = provider || publicProvider;
    if (!activeProvider || !hasDeployedContract) return null;
    return new ethers.Contract(CONTRACTS.tokenAddress, tokenAbi, activeProvider);
  }, [hasDeployedContract, provider, publicProvider]);

  const token = useMemo(() => {
    if (!signer || !hasDeployedContract) return null;
    return new ethers.Contract(CONTRACTS.tokenAddress, tokenAbi, signer);
  }, [hasDeployedContract, signer]);

  const loadTokenMeta = useCallback(async (contract) => {
    if (!contract) return defaultTokenMeta();

    try {
      const [name, symbol, decimals, maxSupply] = await contract.currencyInfo();
      return {
        name,
        symbol,
        decimals: Number(decimals),
        maxSupply,
      };
    } catch {
      const [name, symbol, decimals, maxSupply] = await Promise.all([
        contract.name(),
        contract.symbol(),
        contract.decimals(),
        contract.maxSupply(),
      ]);

      return {
        name,
        symbol,
        decimals: Number(decimals),
        maxSupply,
      };
    }
  }, []);

  const addTokenToMetaMask = useCallback(async () => {
    if (!isMetaMaskAvailable || !hasDeployedContract) {
      setError("Cần cài MetaMask để import GCC.");
      return false;
    }

    const meta = readOnlyToken ? await loadTokenMeta(readOnlyToken) : tokenMeta;
    const tokenAddress = ethers.getAddress(CONTRACTS.tokenAddress);

    setError("");
    setStatus("MetaMask sẽ mở popup import token. Bấm Thêm token để GCC hiện trong ví.");

    try {
      const added = await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: tokenAddress,
            symbol: meta.symbol,
            decimals: meta.decimals,
          },
        },
      });

      if (added) {
        window.localStorage.setItem(TOKEN_ADDED_KEY, "true");
        setTokenAdded(true);
        setStatus(`Đã import ${meta.symbol} vào MetaMask. Mở tab Tokens để xem số dư GCC.`);
        return true;
      }

      setStatus("Bạn đã hủy import GCC trong MetaMask.");
      return false;
    } catch (err) {
      setError(
        `Import tự động thất bại. Vào MetaMask > Import tokens > dán địa chỉ ${tokenAddress}, ký hiệu ${meta.symbol}, số thập phân ${meta.decimals}.`
      );
      setStatus("");
      return false;
    }
  }, [hasDeployedContract, isMetaMaskAvailable, loadTokenMeta, readOnlyToken, tokenMeta]);

  const connectWallet = useCallback(async () => {
    if (!isMetaMaskAvailable) {
      setError("Cần cài MetaMask để sử dụng demo.");
      return;
    }

    setError("");
    const browserProvider = new ethers.BrowserProvider(window.ethereum);
    await browserProvider.send("eth_requestAccounts", []);
    const walletSigner = await browserProvider.getSigner();
    const network = await browserProvider.getNetwork();

    setProvider(browserProvider);
    setSigner(walletSigner);
    setAccount(await walletSigner.getAddress());
    setChainId(Number(network.chainId));

    const contract = new ethers.Contract(CONTRACTS.tokenAddress, tokenAbi, browserProvider);
    const meta = await loadTokenMeta(contract);
    setTokenMeta(meta);
  }, [isMetaMaskAvailable, loadTokenMeta]);

  const refreshHistory = useCallback(async () => {
    if (!readOnlyToken || !account) {
      setActivities([]);
      setVoucherHistory({ unused: [], used: [], all: [] });
      return;
    }

    setHistoryLoading(true);
    try {
      const history = await loadAccountHistory(readOnlyToken, account);
      setActivities(history.activities);
      setVoucherHistory(history.vouchers);
      setError("");
    } catch (err) {
      setActivities([]);
      setVoucherHistory({ unused: [], used: [], all: [] });
      setError(err.shortMessage || err.message || "Không tải được lịch sử hoạt động.");
    } finally {
      setHistoryLoading(false);
    }
  }, [account, readOnlyToken]);

  const refresh = useCallback(async () => {
    if (!readOnlyToken) return;

    const [totalSupply, maxSupply, totalRewarded, totalRedeemed, owner, meta] = await Promise.all([
      readOnlyToken.totalSupply(),
      readOnlyToken.maxSupply(),
      readOnlyToken.totalRewarded(),
      readOnlyToken.totalRedeemed(),
      readOnlyToken.owner(),
      loadTokenMeta(readOnlyToken),
    ]);

    let nativeBalance = ZERO;
    let balance = ZERO;
    let isOwner = false;

    if (provider && account) {
      [nativeBalance, balance] = await Promise.all([
        provider.getBalance(account),
        readOnlyToken.balanceOf(account),
      ]);
      isOwner = owner.toLowerCase() === account.toLowerCase();
    }

    setTokenMeta(meta);
    setData({
      nativeBalance,
      balance,
      totalSupply,
      maxSupply,
      totalRewarded,
      totalRedeemed,
      owner,
      isOwner,
    });

    return { balance, meta };
  }, [account, loadTokenMeta, provider, readOnlyToken]);

  const refreshAll = useCallback(async () => {
    const latest = await refresh();
    if (account && showHistory) {
      await refreshHistory();
    }
    return latest;
  }, [account, refresh, refreshHistory, showHistory]);

  const claimDemoCredits = useCallback(async () => {
    if (!token || !readOnlyToken || !account || chainId !== CONTRACTS.chainId || demoClaiming) {
      return false;
    }

    try {
      const alreadyClaimed = await readOnlyToken.demoClaimed(account);
      if (alreadyClaimed) return false;
    } catch {
      return false;
    }

    setDemoClaiming(true);
    setStatus(`Đang cấp ${CONTRACTS.demoClaimAmount} GCC demo...`);
    setError("");

    try {
      const tx = await token.claimDemoCredits();
      setStatus("Đang chờ xác nhận trên Sepolia...");
      await tx.wait();
      await refreshAll();
      setStatus(
        `Chào mừng! Bạn đã nhận ${CONTRACTS.demoClaimAmount} GCC để trải nghiệm demo. Hãy thử đổi ưu đãi ngay.`
      );
      return true;
    } catch (err) {
      const message = `${err.shortMessage || ""} ${err.reason || ""} ${err.message || ""}`;
      if (!message.includes("Demo already claimed")) {
        setError(getReadableContractError(err));
        setStatus("");
      }
      return false;
    } finally {
      setDemoClaiming(false);
    }
  }, [account, chainId, demoClaiming, readOnlyToken, refreshAll, token]);

  const runTransaction = useCallback(
    async (message, action) => {
      setStatus(message);
      setError("");

      try {
        const tx = await action();
        setStatus("Đang chờ xác nhận trên Sepolia...");
        await tx.wait();
        const latest = await refreshAll();
        const gccBalance = latest?.balance ?? ZERO;
        setStatus(
          `Giao dịch thành công. Số dư GCC hiện tại: ${formatToken(gccBalance)} ${tokenMeta.symbol}.`
        );
      } catch (err) {
        setError(getReadableContractError(err));
        setStatus("");
      }
    },
    [refreshAll, tokenMeta.symbol]
  );

  const rewardParticipant = useCallback(
    async (participant, amount, actionType) => {
      if (!token) return;

      const target = participant?.trim() || account;
      if (!ethers.isAddress(target)) {
        setError("Địa chỉ sinh viên không hợp lệ.");
        return;
      }

      const parsed = parseAmount(amount, tokenMeta.decimals, setError);
      if (parsed === null) return;
      await runTransaction("Đang trả thưởng hành vi xanh...", () =>
        token.rewardParticipant(target, parsed, actionType)
      );
    },
    [account, runTransaction, token, tokenMeta.decimals]
  );

  const redeemPerk = useCallback(
    async (perkId) => {
      if (!token) return;

      const perk = CAMPUS_PERKS.find((item) => item.id === Number(perkId));
      if (!perk) {
        setError("Ưu đãi không hợp lệ.");
        return;
      }

      const required = ethers.parseUnits(perk.gccCost, tokenMeta.decimals);
      if (data.balance < required) {
        setError(
          `Không đủ GCC để đổi. Bạn đang có ${formatToken(data.balance)} GCC, ưu đãi này cần ${perk.gccCost} GCC. Hãy nhận thưởng GCC trước.`
        );
        return;
      }

      setStatus("Đang đổi ưu đãi...");
      setError("");

      try {
        const tx = await token.redeemPerk(perkId);
        setStatus("Đang chờ xác nhận trên Sepolia...");
        const receipt = await tx.wait();
        const iface = new ethers.Interface(tokenAbi);
        let voucher = null;

        for (const log of receipt.logs) {
          try {
            const parsed = iface.parseLog(log);
            if (parsed?.name === "PerkRedeemed") {
              voucher = {
                voucherId: Number(parsed.args.voucherId),
                student: parsed.args.student,
                perkId: Number(parsed.args.perkId),
                perkCode: parsed.args.perkCode,
                perkTitle: parsed.args.perkTitle,
                amount: parsed.args.amount,
                redeemedAt: Number(parsed.args.redeemedAt),
                txHash: receipt.hash,
                used: false,
              };
            }
          } catch {
            // Ignore unrelated logs.
          }
        }

        setLastVoucher(voucher);
        setShowHistory(true);
        await refresh();
        await refreshHistory();
        setStatus(
          voucher
            ? `Đổi thành công. Đưa mã ${formatVoucherCode(voucher.voucherId)} cho Phòng Sustainability để nhận ưu đãi.`
            : "Đổi thành công."
        );
      } catch (err) {
        setError(getReadableContractError(err));
        setStatus("");
      }
    },
    [data.balance, refresh, refreshHistory, token, tokenMeta.decimals]
  );

  const verifyVoucher = useCallback(
    async (voucherId) => {
      if (!readOnlyToken || !voucherId) return null;

      const voucher = await readOnlyToken.getVoucher(voucherId);
      const result = {
        voucherId: Number(voucherId),
        student: voucher[0],
        perkId: Number(voucher[1]),
        amount: voucher[2],
        perkCode: voucher[3],
        perkTitle: voucher[4],
        redeemedAt: Number(voucher[5]),
        used: voucher[6],
      };

      setVerifiedVoucher(result);
      return result;
    },
    [readOnlyToken]
  );

  const markVoucherUsed = useCallback(
    async (voucherId) => {
      if (!token) return;
      await runTransaction("Đang xác nhận voucher đã sử dụng...", () => token.markVoucherUsed(voucherId));
      await verifyVoucher(voucherId);
      setShowHistory(true);
      await refresh();
      await refreshHistory();
    },
    [refresh, refreshHistory, runTransaction, token, verifyVoucher]
  );

  const transferCredits = useCallback(
    async (recipient, amount) => {
      if (!token) return;
      if (!ethers.isAddress(recipient)) {
        setError("Địa chỉ người nhận không hợp lệ.");
        return;
      }

      const parsed = parseAmount(amount, tokenMeta.decimals, setError);
      if (parsed === null) return;

      await runTransaction(`Đang chuyển ${tokenMeta.symbol}...`, () => token.transfer(recipient, parsed));
    },
    [runTransaction, token, tokenMeta.decimals, tokenMeta.symbol]
  );

  useEffect(() => {
    if (!readOnlyToken) return undefined;

    loadTokenMeta(readOnlyToken).then(setTokenMeta).catch(() => undefined);
  }, [loadTokenMeta, readOnlyToken]);

  useEffect(() => {
    demoClaimAttemptedRef.current = false;
  }, [account]);

  useEffect(() => {
    if (
      !account ||
      !token ||
      !readOnlyToken ||
      chainId !== CONTRACTS.chainId ||
      demoClaimAttemptedRef.current
    ) {
      return undefined;
    }

    demoClaimAttemptedRef.current = true;
    claimDemoCredits();
  }, [account, chainId, claimDemoCredits, readOnlyToken, token]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!showHistory || !account) return undefined;
    refreshHistory();
  }, [account, refreshHistory, showHistory]);

  useEffect(() => {
    if (!account || !readOnlyToken) return undefined;

    const interval = window.setInterval(() => {
      refreshAll();
    }, AUTO_REFRESH_MS);

    return () => window.clearInterval(interval);
  }, [account, readOnlyToken, refreshAll]);

  const copyVoucher = useCallback(async (voucher) => {
    const ok = await copyText(buildVoucherCopyText(voucher));
    setCopyMessage(ok ? "Đã sao chép voucher." : "Không sao chép được. Hãy sao chép thủ công.");
    return ok;
  }, []);

  useEffect(() => {
    if (!copyMessage) return undefined;
    const timer = window.setTimeout(() => setCopyMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [copyMessage]);

  useEffect(() => {
    if (!isMetaMaskAvailable) return undefined;

    const handleAccountsChanged = () => connectWallet();
    const handleChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [connectWallet, isMetaMaskAvailable]);

  return {
    account,
    chainId,
    data,
    tokenMeta,
    tokenAdded,
    lastVoucher,
    verifiedVoucher,
    showHistory,
    setShowHistory,
    historyLoading,
    activities,
    voucherHistory,
    copyMessage,
    demoClaiming,
    campusPerks: CAMPUS_PERKS,
    status,
    error,
    isMetaMaskAvailable,
    hasDeployedContract,
    isCorrectNetwork: chainId === CONTRACTS.chainId,
    connectWallet,
    addTokenToMetaMask,
    refresh,
    refreshHistory,
    copyVoucher,
    claimDemoCredits,
    rewardParticipant,
    redeemPerk,
    verifyVoucher,
    markVoucherUsed,
    transferCredits,
  };
}

function defaultData() {
  return {
    nativeBalance: ZERO,
    balance: ZERO,
    totalSupply: ZERO,
    maxSupply: ZERO,
    totalRewarded: ZERO,
    totalRedeemed: ZERO,
    owner: "",
    isOwner: false,
  };
}

function defaultTokenMeta() {
  return {
    name: CONTRACTS.assetName || "GreenCampus Credit",
    symbol: CONTRACTS.symbol || "GCC",
    decimals: 18,
    maxSupply: ZERO,
  };
}

function parseAmount(amount, decimals, setError) {
  try {
    const parsed = ethers.parseUnits(amount || "0", decimals);
    if (parsed <= ZERO) {
      setError("Số lượng phải lớn hơn 0.");
      return null;
    }
    return parsed;
  } catch {
    setError("Số lượng không hợp lệ.");
    return null;
  }
}

export function formatToken(value) {
  return Number(ethers.formatEther(value || ZERO)).toLocaleString("vi-VN", {
    maximumFractionDigits: 4,
  });
}

export function tokenToNumber(value) {
  return Number(ethers.formatEther(value || ZERO));
}

export function hasEnoughBalance(balance, gccCost, decimals = 18) {
  try {
    const required = ethers.parseUnits(String(gccCost), decimals);
    return (balance || ZERO) >= required;
  } catch {
    return false;
  }
}

export function formatSepoliaEth(value) {
  return Number(ethers.formatEther(value || ZERO)).toLocaleString("vi-VN", {
    maximumFractionDigits: 6,
  });
}

export function gccAmountToSepoliaEth(gccAmount) {
  const gcc = Number(gccAmount || 0);
  if (!Number.isFinite(gcc)) return 0;
  return gcc * CONTRACTS.gccToSepoliaEthRate;
}

export function formatGccAsSepoliaEth(gccAmount) {
  return gccAmountToSepoliaEth(gccAmount).toLocaleString("vi-VN", {
    maximumFractionDigits: 6,
  });
}

export function tokenAmountToSepoliaEth(tokenAmount) {
  return gccAmountToSepoliaEth(ethers.formatEther(tokenAmount || ZERO));
}

export function formatTokenAsSepoliaEth(tokenAmount) {
  return tokenAmountToSepoliaEth(tokenAmount).toLocaleString("vi-VN", {
    maximumFractionDigits: 6,
  });
}

export function shortAddress(address) {
  if (!address) return "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export async function copyText(text) {
  if (!text) return false;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.left = "-1000px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function getReadableContractError(err) {
  const message = `${err.shortMessage || ""} ${err.reason || ""} ${err.message || ""}`;

  if (message.includes("Demo already claimed")) {
    return "Bạn đã nhận GCC demo rồi.";
  }

  if (message.includes("Insufficient credits") || message.includes("ERC20InsufficientBalance")) {
    return "Không đủ GCC. Hãy nhận thưởng trước khi đổi ưu đãi.";
  }

  if (message.includes("OwnableUnauthorizedAccount") || message.includes("Not reward operator")) {
    return "Chỉ admin/owner mới thực hiện được thao tác này.";
  }

  if (message.includes("Invalid participant")) {
    return "Địa chỉ sinh viên không hợp lệ.";
  }

  if (message.includes("Exceeds max supply")) {
    return "Vượt quá lượng phát hành tối đa của hệ thống GCC.";
  }

  if (message.includes("Voucher already used")) {
    return "Voucher này đã được sử dụng.";
  }

  if (message.includes("Voucher not found")) {
    return "Không tìm thấy voucher.";
  }

  return err.shortMessage || err.reason || err.message || "Giao dịch thất bại.";
}

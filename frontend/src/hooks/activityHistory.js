import { ethers } from "ethers";
import tokenAbi from "../abi/GreenCampusCredit.json";
import { CONTRACTS } from "../config/contracts.js";
import { formatVoucherCode } from "../config/perks.js";

const iface = new ethers.Interface(tokenAbi);
const LOG_CHUNK_SIZE = 40000;
const HISTORY_LOOKBACK_BLOCKS = 200000;

const ACTION_LABELS = {
  BIKE_TO_CAMPUS: "Đạp xe đến trường",
  RECYCLING: "Tái chế",
  PUBLIC_TRANSPORT: "Phương tiện công cộng",
  DEMO_WELCOME: "Nhận GCC demo",
};

function formatTokenValue(value) {
  return Number(ethers.formatEther(value || 0n)).toLocaleString("vi-VN", {
    maximumFractionDigits: 4,
  });
}

function formatActionType(actionType) {
  return ACTION_LABELS[actionType] || actionType;
}

function addressTopic(address) {
  return ethers.zeroPadValue(ethers.getAddress(address), 32);
}

async function queryLogs(provider, contractAddress, topics, fromBlock, toBlock) {
  const logs = [];
  let cursor = fromBlock;

  while (cursor <= toBlock) {
    const chunkEnd = Math.min(cursor + LOG_CHUNK_SIZE - 1, toBlock);
    const chunk = await provider.getLogs({
      address: contractAddress,
      topics,
      fromBlock: cursor,
      toBlock: chunkEnd,
    });
    logs.push(...chunk);
    cursor = chunkEnd + 1;
  }

  return logs;
}

function parseNamedLogs(logs, eventName) {
  return logs
    .map((log) => {
      try {
        const parsed = iface.parseLog(log);
        if (parsed?.name !== eventName) return null;
        return {
          args: parsed.args,
          transactionHash: log.transactionHash,
          blockNumber: log.blockNumber,
          index: log.index,
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

async function queryNamedEvents(provider, contractAddress, eventName, topicTail, fromBlock, toBlock) {
  const event = iface.getEvent(eventName);
  const topics = [event.topicHash, ...topicTail];
  const logs = await queryLogs(provider, contractAddress, topics, fromBlock, toBlock);
  return parseNamedLogs(logs, eventName);
}

export function buildVoucherCopyText(voucher) {
  return [
    "GreenCampus Credit - Voucher",
    `Mã: ${formatVoucherCode(voucher.voucherId)}`,
    `Ưu đãi: ${voucher.perkTitle}`,
    `Chi phí: ${formatTokenValue(voucher.amount)} GCC`,
    `Sinh viên: ${voucher.student}`,
    `Trạng thái: ${voucher.used ? "Đã sử dụng" : "Chưa sử dụng"}`,
    `Giao dịch: ${voucher.txHash || "-"}`,
    `Hợp đồng: ${CONTRACTS.tokenAddress}`,
    `Mạng: Sepolia`,
  ].join("\n");
}

export async function loadAccountHistory(readOnlyToken, account) {
  if (!readOnlyToken || !account) {
    return { activities: [], vouchers: { unused: [], used: [], all: [] } };
  }

  const provider = readOnlyToken.runner?.provider;
  if (!provider) {
    return { activities: [], vouchers: { unused: [], used: [], all: [] } };
  }

  const currentBlock = await provider.getBlockNumber();
  const fromBlock = Math.max(0, currentBlock - HISTORY_LOOKBACK_BLOCKS);
  const accountAddress = ethers.getAddress(account);
  const accountTopic = addressTopic(accountAddress);
  const contractAddress = await readOnlyToken.getAddress();

  const [
    rewardsReceived,
    rewardsIssued,
    redeems,
    transfersOut,
    transfersIn,
    vouchersMarked,
  ] = await Promise.all([
    queryNamedEvents(provider, contractAddress, "ParticipantRewarded", [accountTopic, null], fromBlock, currentBlock),
    queryNamedEvents(provider, contractAddress, "ParticipantRewarded", [null, accountTopic], fromBlock, currentBlock),
    queryNamedEvents(provider, contractAddress, "PerkRedeemed", [null, accountTopic, null], fromBlock, currentBlock),
    queryNamedEvents(provider, contractAddress, "Transfer", [accountTopic, null], fromBlock, currentBlock),
    queryNamedEvents(provider, contractAddress, "Transfer", [null, accountTopic], fromBlock, currentBlock),
    queryNamedEvents(provider, contractAddress, "VoucherMarkedUsed", [null, accountTopic], fromBlock, currentBlock),
  ]);

  const activities = [];

  for (const event of rewardsReceived) {
    activities.push({
      id: `reward-in-${event.transactionHash}-${event.index}`,
      type: "reward_received",
      title: "Nhận thưởng GCC",
      detail: `${formatTokenValue(event.args.amount)} GCC — ${formatActionType(event.args.actionType)}`,
      counterparty: event.args.operator,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: null,
    });
  }

  for (const event of rewardsIssued) {
    activities.push({
      id: `reward-out-${event.transactionHash}-${event.index}`,
      type: "reward_issued",
      title: "Trả thưởng sinh viên",
      detail: `${formatTokenValue(event.args.amount)} GCC — ${formatActionType(event.args.actionType)}`,
      counterparty: event.args.participant,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: null,
    });
  }

  for (const event of redeems) {
    activities.push({
      id: `redeem-${event.transactionHash}-${event.index}`,
      type: "redeem",
      title: "Đổi ưu đãi",
      detail: `${formatVoucherCode(Number(event.args.voucherId))} — ${event.args.perkTitle}`,
      counterparty: event.args.student,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: Number(event.args.redeemedAt),
      voucherId: Number(event.args.voucherId),
    });
  }

  for (const event of transfersOut) {
    activities.push({
      id: `transfer-out-${event.transactionHash}-${event.index}`,
      type: "transfer_out",
      title: "Chuyển GCC đi",
      detail: `${formatTokenValue(event.args.value)} GCC`,
      counterparty: event.args.to,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: null,
    });
  }

  for (const event of transfersIn) {
    if (event.args.from === ethers.ZeroAddress) continue;
    activities.push({
      id: `transfer-in-${event.transactionHash}-${event.index}`,
      type: "transfer_in",
      title: "Nhận GCC",
      detail: `${formatTokenValue(event.args.value)} GCC`,
      counterparty: event.args.from,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: null,
    });
  }

  for (const event of vouchersMarked) {
    activities.push({
      id: `voucher-used-${event.transactionHash}-${event.index}`,
      type: "voucher_verified",
      title: "Xác nhận voucher đã dùng",
      detail: formatVoucherCode(Number(event.args.voucherId)),
      counterparty: event.args.verifier,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber,
      timestamp: null,
      voucherId: Number(event.args.voucherId),
    });
  }

  activities.sort((a, b) => b.blockNumber - a.blockNumber);

  const voucherMap = new Map();
  for (const event of redeems) {
    const voucherId = Number(event.args.voucherId);
    voucherMap.set(voucherId, {
      voucherId,
      student: event.args.student,
      perkId: Number(event.args.perkId),
      perkCode: event.args.perkCode,
      perkTitle: event.args.perkTitle,
      amount: event.args.amount,
      redeemedAt: Number(event.args.redeemedAt),
      txHash: event.transactionHash,
      used: false,
    });
  }

  const voucherIds = [...voucherMap.keys()];
  if (voucherIds.length > 0) {
    const voucherStates = await Promise.all(
      voucherIds.map(async (voucherId) => {
        const voucher = await readOnlyToken.getVoucher(voucherId);
        return { voucherId, used: voucher[6] };
      })
    );

    for (const state of voucherStates) {
      const entry = voucherMap.get(state.voucherId);
      if (entry) entry.used = state.used;
    }
  }

  const vouchers = [...voucherMap.values()].sort((a, b) => b.voucherId - a.voucherId);
  const unused = vouchers.filter((item) => !item.used);
  const used = vouchers.filter((item) => item.used);

  return { activities, vouchers: { unused, used, all: vouchers } };
}

export function formatActivityTime(timestamp) {
  if (!timestamp) return "—";
  return new Date(timestamp * 1000).toLocaleString("vi-VN");
}

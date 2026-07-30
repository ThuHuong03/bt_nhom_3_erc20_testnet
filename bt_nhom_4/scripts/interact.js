import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { network } from "hardhat";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const connection = await network.create();
const { ethers } = connection;

async function main() {
  const deploymentPath = path.join(__dirname, "..", "deployments", `${connection.networkName}.json`);
  if (!fs.existsSync(deploymentPath)) {
    throw new Error(`Deployment file not found: ${deploymentPath}. Run npm run deploy:sepolia first.`);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const [operator] = await ethers.getSigners();
  if (!operator) {
    throw new Error("No operator account available. Set SEPOLIA_PRIVATE_KEY in .env.");
  }

  const token = await ethers.getContractAt("GreenCampusCredit", deployment.token);
  const participant = process.env.TOKEN_RECIPIENT_ADDRESS || operator.address;
  const rewardAmount = process.env.TOKEN_REWARD_AMOUNT || "50";
  const actionType = process.env.REWARD_ACTION_TYPE || "BIKE_TO_CAMPUS";
  const redeemPerkId = Number(process.env.REDEEM_PERK_ID || "1");

  console.log("Use case:", deployment.useCase);
  console.log("Network:", deployment.network);
  console.log("Token address:", deployment.token);
  console.log("Operator:", operator.address);
  console.log("Participant:", participant);

  const parsedReward = ethers.parseUnits(rewardAmount, deployment.decimals);
  const rewardTx = await token.rewardParticipant(participant, parsedReward, actionType);
  console.log("Reward submitted:", rewardTx.hash);
  await rewardTx.wait();
  console.log("Rewarded:", rewardAmount, deployment.symbol, "for", actionType);

  if (participant.toLowerCase() === operator.address.toLowerCase()) {
    const redeemTx = await token.redeemPerk(redeemPerkId);
    console.log("Redeem submitted:", redeemTx.hash);
    const receipt = await redeemTx.wait();
    console.log("Redeemed perk ID:", redeemPerkId);
    console.log("Voucher ID:", await token.nextVoucherId());
    console.log("Tx hash:", receipt.hash);
  } else {
    console.log(
      "Participant balance after reward:",
      ethers.formatUnits(await token.balanceOf(participant), deployment.decimals),
      deployment.symbol
    );
  }

  console.log("Circulating supply:", ethers.formatUnits(await token.totalSupply(), deployment.decimals), deployment.symbol);
  console.log("Total rewarded:", ethers.formatUnits(await token.totalRewarded(), deployment.decimals), deployment.symbol);
  console.log("Total redeemed:", ethers.formatUnits(await token.totalRedeemed(), deployment.decimals), deployment.symbol);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

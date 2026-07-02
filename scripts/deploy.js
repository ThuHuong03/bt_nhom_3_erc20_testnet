import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { artifacts, network } from "hardhat";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const connection = await network.create();
const { ethers } = connection;

const MAX_SUPPLY = ethers.parseUnits("1000000", 18);

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error(
      `No deployer account available for network "${connection.networkName}". Set SEPOLIA_PRIVATE_KEY in .env.`
    );
  }

  const token = await ethers.deployContract("GreenCampusCredit", [deployer.address, MAX_SUPPLY]);
  await token.waitForDeployment();

  const chain = await ethers.provider.getNetwork();
  const deployment = {
    network: connection.networkName,
    chainId: Number(chain.chainId),
    deployer: deployer.address,
    token: await token.getAddress(),
    name: await token.name(),
    symbol: await token.symbol(),
    decimals: Number(await token.decimals()),
    maxSupply: MAX_SUPPLY.toString(),
    useCase: "GreenCampus Credit - ESG loyalty token for sustainable campus activities",
  };

  await writeDeploymentFiles(deployment);

  console.log("GreenCampusCredit deployed to:", deployment.token);
  console.log("Network:", deployment.network, `(${deployment.chainId})`);
  console.log("Sustainability office:", deployment.deployer);
  console.log("Max supply:", ethers.formatUnits(MAX_SUPPLY, deployment.decimals), deployment.symbol);
  console.log("Initial circulating supply: 0 (credits are minted only when students earn rewards)");
}

async function writeDeploymentFiles(deployment) {
  const rootDir = path.join(__dirname, "..");
  const deploymentsDir = path.join(rootDir, "deployments");
  const frontendConfigDir = path.join(rootDir, "frontend", "src", "config");
  const frontendAbiPath = path.join(rootDir, "frontend", "src", "abi", "GreenCampusCredit.json");

  fs.mkdirSync(deploymentsDir, { recursive: true });
  fs.mkdirSync(frontendConfigDir, { recursive: true });
  fs.writeFileSync(path.join(deploymentsDir, `${deployment.network}.json`), `${JSON.stringify(deployment, null, 2)}\n`);

  const tokenArtifact = await artifacts.readArtifact("GreenCampusCredit");
  const abiJson = `${JSON.stringify(tokenArtifact.abi, null, 2)}\n`;
  fs.writeFileSync(path.join(deploymentsDir, "GreenCampusCredit.abi.json"), abiJson);
  fs.writeFileSync(frontendAbiPath, abiJson);

  const frontendConfig = `export const CONTRACTS = ${JSON.stringify(
    {
      chainId: deployment.chainId,
      tokenAddress: deployment.token,
      symbol: deployment.symbol,
      assetName: deployment.name,
      nativeAssetSymbol: deployment.chainId === 11155111 ? "SepoliaETH" : "ETH",
      gccToSepoliaEthRate: 0.001,
      demoClaimAmount: 1000,
    },
    null,
    2
  )};\n`;

  fs.writeFileSync(path.join(frontendConfigDir, "contracts.js"), frontendConfig);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("GreenCampusCredit", function () {
  const maxSupply = ethers.parseUnits("1000000", 18);
  const rewardAmount = ethers.parseUnits("50", 18);
  const transferAmount = ethers.parseUnits("5", 18);

  async function deployFixture() {
    const [office, student, peer] = await ethers.getSigners();
    const token = await ethers.deployContract("GreenCampusCredit", [office.address, maxSupply]);

    return { office, student, peer, token };
  }

  async function expectRevert(promise) {
    try {
      await promise;
      expect.fail("Expected transaction to revert");
    } catch (error) {
      expect(error.message).to.not.equal("Expected transaction to revert");
    }
  }

  it("starts with zero supply and a capped reward pool", async function () {
    const { token } = await deployFixture();

    expect(await token.CURRENCY_NAME()).to.equal("GreenCampus Credit");
    expect(await token.CURRENCY_SYMBOL()).to.equal("GCC");
    expect(await token.perkCount()).to.equal(5n);
    expect(await token.totalSupply()).to.equal(0n);
    expect(await token.maxSupply()).to.equal(maxSupply);
  });

  it("rewards students for sustainable actions", async function () {
    const { office, student, token } = await deployFixture();

    await token.connect(office).rewardParticipant(student.address, rewardAmount, "RECYCLING");

    expect(await token.balanceOf(student.address)).to.equal(rewardAmount);
    expect(await token.totalRewarded()).to.equal(rewardAmount);
  });

  it("allows students to transfer earned credits", async function () {
    const { office, student, peer, token } = await deployFixture();

    await token.connect(office).rewardParticipant(student.address, rewardAmount, "PUBLIC_TRANSPORT");
    await token.connect(student).transfer(peer.address, transferAmount);

    expect(await token.balanceOf(peer.address)).to.equal(transferAmount);
  });

  it("redeems a predefined perk and issues a voucher", async function () {
    const { office, student, token } = await deployFixture();

    await token.connect(office).rewardParticipant(student.address, rewardAmount, "ENERGY_SAVING");
    const tx = await token.connect(student).redeemPerk(1);
    await tx.wait();

    const voucher = await token.getVoucher(1);
    expect(voucher[0]).to.equal(student.address);
    expect(voucher[3]).to.equal("FREE_COFFEE");
    expect(voucher[6]).to.equal(false);
    expect(await token.balanceOf(student.address)).to.equal(ethers.parseUnits("40", 18));
  });

  it("lets the school mark a voucher as used", async function () {
    const { office, student, token } = await deployFixture();

    await token.connect(office).rewardParticipant(student.address, rewardAmount, "ENERGY_SAVING");
    await token.connect(student).redeemPerk(1);
    await token.connect(office).markVoucherUsed(1);

    const voucher = await token.getVoucher(1);
    expect(voucher[6]).to.equal(true);
  });

  it("blocks rewards above the max supply", async function () {
    const { office, student, token } = await deployFixture();

    await expectRevert(token.connect(office).rewardParticipant(student.address, maxSupply + 1n, "OVER_MINT"));
  });

  it("blocks non-operators from minting rewards", async function () {
    const { student, token } = await deployFixture();

    await expectRevert(token.connect(student).rewardParticipant(student.address, rewardAmount, "FAKE_REWARD"));
  });

  it("lets first-time visitors claim demo credits once", async function () {
    const { student, token } = await deployFixture();
    const demoAmount = ethers.parseUnits("1000", 18);

    await token.connect(student).claimDemoCredits();

    expect(await token.balanceOf(student.address)).to.equal(demoAmount);
    expect(await token.demoClaimed(student.address)).to.equal(true);
    expect(await token.totalRewarded()).to.equal(demoAmount);

    await expectRevert(token.connect(student).claimDemoCredits());
  });
});

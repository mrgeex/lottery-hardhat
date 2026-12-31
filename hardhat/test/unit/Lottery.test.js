import { assert, expect } from "chai";
import hre from "hardhat";
import { devChains, networkConfig } from "../../helper-hardhat-config.js";

const { ethers, deployments, getNamedAccounts, network } = hre;

!devChains.includes(network.name)
    ? describe.skip()
    : describe("Testing Lottery", () => {
          let lotteryContract,
              vrfCoordinatorV2_5Contract,
              subId,
              deployer,
              entranceFee;

          beforeEach(async () => {
              deployer = (await getNamedAccounts()).deployer;
              await deployments.fixture(["all"]);

              vrfCoordinatorV2_5Contract = await ethers.getContract(
                  "VRFCoordinatorV2_5Mock",
              );
              lotteryContract = await ethers.getContract("Lottery");

              entranceFee = await lotteryContract.getEntranceFee();
          });

          describe("constructor", () => {
              it("should initialize the lottery", async () => {
                  const lotteryState = await lotteryContract.getLotteryState();
                  const interval = await lotteryContract.getInterval();

                  assert.equal(lotteryState.toString(), "0");
                  assert.equal(
                      interval,
                      networkConfig[network.config.chainId]["interval"],
                  );
              });
          });

          describe("enter Lottery", () => {
              it("should revert if not enough ETH paid", async () => {
                  await expect(
                      lotteryContract.enterLottery(),
                  ).to.be.revertedWithCustomError(
                      lotteryContract,
                      "Lottery__NotEnoughETHPaid",
                  );
              });

              it("should add players", async () => {
                  await lotteryContract.enterLottery({
                      value: entranceFee,
                  });
                  const lastPlayer = await lotteryContract.getPlayer(0);
                  assert.equal(lastPlayer, deployer);
              });
          });
          describe("check Lottery", () => {});
          describe("pick random winner", () => {});
      });

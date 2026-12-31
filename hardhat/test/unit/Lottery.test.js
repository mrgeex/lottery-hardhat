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
              entranceFee,
              interval;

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
                  interval = await lotteryContract.getInterval();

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

              it("should emit LotteryEnter event", async () => {
                  await expect(
                      await lotteryContract.enterLottery({
                          value: entranceFee,
                      }),
                  )
                      .to.emit(lotteryContract, "LotteryEnter")
                      .withArgs(deployer);
              });

              it("should not allow new users to enter when calculating", async () => {
                  await lotteryContract.enterLottery({ value: entranceFee });
                  await network.provider.send("evm_increaseTime", [
                      Number(interval) + 1,
                  ]);
                  await network.provider.send("evm_mine", []);

                  await lotteryContract.onReport("0x", "0x");
                  await expect(
                      lotteryContract.enterLottery({
                          value: entranceFee,
                      }),
                  ).to.be.revertedWithCustomError(
                      lotteryContract,
                      "Lottery__NotOpen",
                  );
              });
          });
          describe("check Lottery", () => {});
          describe("pick random winner", () => {});
      });

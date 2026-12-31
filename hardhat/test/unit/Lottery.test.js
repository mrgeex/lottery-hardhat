import { assert, expect } from "chai";
import hre from "hardhat";
import { devChains, networkConfig } from "../../helper-hardhat-config.js";

const { ethers, deployments, getNamedAccounts, network } = hre;

!devChains.includes(network.name)
    ? describe.skip()
    : describe("Testing Lottery", () => {
          let lotteryContract, vrfCoordinatorV2_5Contract, subId, deployer;

          beforeEach(async () => {
              deployer = (await getNamedAccounts()).deployer;
              await deployments.fixture(["all"]);

              vrfCoordinatorV2_5Contract = await ethers.getContract(
                  "VRFCoordinatorV2_5Mock",
              );
              lotteryContract = await ethers.getContract("Lottery");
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
          describe("enter Lottery", () => {});
          describe("check Lottery", () => {});
          describe("pick random winner", () => {});
      });

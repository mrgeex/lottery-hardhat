import { assert, expect } from "chai";
import hre from "hardhat";
import { devChains, networkConfig } from "../../helper-hardhat-config.js";

const { ethers, deployments, getNamedAccounts, network } = hre;

!devChains.includes(network.name)
    ? describe.skip()
    : describe("Testing Lottery", () => {
          let lotteryAddress,
              lotteryContract,
              vrfCoordinatorV2_5Contract,
              vrfCoordinatorV2_5Address,
              subId,
              deployer;

          beforeEach(async () => {
              deployer = (await getNamedAccounts()).deployer;
              await deployments.fixture(["all"]);

              vrfCoordinatorV2_5Address = (
                  await deployments.get("VRFCoordinatorV2_5Mock")
              ).address;
              // vrfCoordinatorV2_5Contract = await ethers.getContract('VRFCoordinatorV2_5Mock');
              vrfCoordinatorV2_5Contract = await ethers.getContractAt(
                  "VRFCoordinatorV2_5Mock",
                  vrfCoordinatorV2_5Address,
                  await ethers.getSigner(deployer),
              );

              lotteryAddress = (await deployments.get("Lottery")).address;
              lotteryContract = await ethers.getContractAt(
                  "Lottery",
                  lotteryAddress,
                  await ethers.getSigner(deployer),
              );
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

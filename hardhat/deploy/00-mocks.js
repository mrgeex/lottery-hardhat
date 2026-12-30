import hre from "hardhat";
const { network, ethers } = hre;
import { devChains } from "../helper-hardhat-config.js";

async function deployMocks({ getNamedAccounts, deployments }) {
    const { deploy, log } = deployments;
    const { deployer } = await getNamedAccounts();
    let _args = [
        ethers.parseEther("0.001"), // the premium
        ethers.parseUnits("1", "gwei"),
        ethers.parseEther("0.004"),
    ];

    if (devChains.includes(network.name)) {
        log("-------------------------------");
        log(
            `Local network detected! --${network.name}-- \n>>>Deploying mocks...\n`,
        );
        await deploy("VRFCoordinatorV2_5Mock", {
            contract: "VRFCoordinatorV2_5Mock",
            from: deployer,
            args: _args,
            log: true,
        });
        log("Mocks Deployed!");
        log("-------------------------------");
    }
}

deployMocks.tags = ["all", "mocks"];

export default deployMocks;

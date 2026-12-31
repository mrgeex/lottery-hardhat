import hre from "hardhat";
import { devChains, networkConfig } from "../helper-hardhat-config.js";
import { verify } from "../utils/verify.js";

const { network, ethers } = hre;

async function deployLottery({ getNamedAccounts, deployments }) {
    const { deploy, log } = deployments;
    const { deployer } = await getNamedAccounts();
    const chainId = network.config.chainId;

    // Get VRFCoordinator address
    let vrfCoordinatorV2_5Contract, vrfCoordinatorV2_5, subId;
    if (devChains.includes(network.name)) {
        vrfCoordinatorV2_5 = (await deployments.get("VRFCoordinatorV2_5Mock"))
            .address;
        vrfCoordinatorV2_5Contract = await ethers.getContract(
            "VRFCoordinatorV2_5Mock",
        );

        // create a subscription
        const txResponse =
            await vrfCoordinatorV2_5Contract.createSubscription();
        const txReceipt = await txResponse.wait(1);

        const event = txReceipt.logs
            .map((log) => vrfCoordinatorV2_5Contract.interface.parseLog(log))
            .find((event) => event?.name === "SubscriptionCreated");
        subId = event.args.subId;
        log(`---------SubID === ${subId}`);
        log(`>>>Funding subscription...`);
        // fund subscription
        await vrfCoordinatorV2_5Contract.fundSubscription(
            subId,
            ethers.parseEther("100"),
        );
        const { balance } =
            await vrfCoordinatorV2_5Contract.getSubscription(subId);
        log(`Subscription balance: ${ethers.formatEther(balance)} ETH`);
    } else {
        vrfCoordinatorV2_5 = networkConfig[chainId].vrfCoordinatorV2_5;
        subId = networkConfig[chainId].subscriptionId;
    }

    let _args = [
        vrfCoordinatorV2_5, // vrfCoordinatorV2_5,
        networkConfig[chainId].entranceFee, // _entranceFee,
        networkConfig[chainId].gasLane, // _gasLane,
        subId, // _subscriptionId,
        networkConfig[chainId].gasLimit, // _callbackGasLimit,
        networkConfig[chainId].interval, // _interval,
        deployer, // _forwarder,
    ];

    // deploy the Lottery contract
    const lotteryContract = await deploy("Lottery", {
        from: deployer,
        args: _args,
        log: true,
        waitConfirmations: network.config.waitConfirmations || 1,
    });
    log("-------------------------------");

    // add contract as consumer to subscription
    log(`>>>Adding contract as consumer to subscription...`);
    const consumerTxResponse = await vrfCoordinatorV2_5Contract.addConsumer(
        subId,
        lotteryContract.address,
    );
    await consumerTxResponse.wait(1);

    if (!devChains.includes(network.name) && process.env.ETHERSCAN_API_KEY) {
        await verify(lotteryContract.address, _args);
    }
}

deployLottery.tags = ["all", "lottery"];
deployLottery.dependencies = "mocks";

export default deployLottery;

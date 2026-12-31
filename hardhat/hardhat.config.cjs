require("@nomicfoundation/hardhat-toolbox");
require("hardhat-deploy");
require("hardhat-deploy-ethers");
require("dotenv").config();
require("hardhat-preprocessor");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
    preprocess: {
        eachLine: () => ({
            transform: (line) =>
                line.replace(
                    /@openzeppelin\/contracts@(\d+\.\d+\.\d+)\//g,
                    "@openzeppelin/contracts-$1/",
                ),
        }),
    },
    defaultNetwork: "hardhat",
    networks: {
        hardhat: {
            chainId: 31337,
            blockConfirmations: 1,
        },
        sepolia: {
            chainId: 11155111,
            blockConfirmations: 6,
            url: process.env.SEPOLIA_RPC_URL,
            accounts: [process.env.SEPOLIA_PRIV_KEY],
        },
    },
    solidity: "0.8.28",
    namedAccounts: {
        deployer: { default: 0 },
        player: { default: 1 },
    },
};

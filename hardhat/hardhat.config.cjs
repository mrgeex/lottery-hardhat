require("@nomicfoundation/hardhat-toolbox");
require("hardhat-deploy");
require("dotenv").config();
require("hardhat-preprocessor");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
    preprocess: {
        eachLine: () => ({
            transform: (line) =>
                line.replace(
                    /@openzeppelin\/contracts@5\.0\.2\//g,
                    "@openzeppelin/contracts-5.0.2/",
                ),
        }),
    },
    solidity: "0.8.28",
};

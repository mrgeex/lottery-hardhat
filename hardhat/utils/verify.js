import hre from "hardhat";
const { run } = hre;

async function verify(contractAddress, args) {
    try {
        console.log("\n>>>verifying contracts...");
        await run("verify:verify", {
            address: contractAddress,
            constructorArguments: args,
        });
    } catch (e) {
        if (e.message.toLowerCase().includes("already verified"))
            console.log("Already verified");
        else console.error(e);
    }
}

export { verify };

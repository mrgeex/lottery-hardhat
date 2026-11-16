// SPDX-License-Identifier: MIT
pragma solidity ^0.8.7;

error Lottery__NotEnoughETHPaid();

contract Lottery {
    uint256 private immutable i_entranceFee;
    address payable[] private s_players;

    event LotteryEnter(address indexed player);

    constructor() {}

    // Register members (Paid registration)
    function enterLottery() public {
        if (msg.value < i_entranceFee) {
            revert(Lottery__NotEnoughETHPaid);
            emit LotteryEnter(msg.sender);
        }
        s_players.push(payable(msg.sender));
    }
    // Pick a random winner (Chainlink oracle random number)
    // Winner to be selected every x minutes (automated)

    function getEntranceFee() public view returns (uint256) {
        return i_entranceFee;
    }

    function getPlayer(uint256 index) public view returns (address) {
        return s_players[index];
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.7;

import "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";
import "@chainlink/contracts/src/v0.8/vrf/dev/interfaces/IVRFCoordinatorV2Plus.sol";

error Lottery__NotEnoughETHPaid();
error Lottery__FailedTransfer();

contract Lottery is VRFConsumerBaseV2Plus {
    uint256 private immutable i_entranceFee;
    address payable[] private s_players;
    IVRFCoordinatorV2Plus private immutable i_vrfCoordinator;
    bytes32 private immutable i_gasLane;
    uint64 private immutable i_subscriptionId;
    uint32 private immutable i_callbackGasLimit;
    uint16 private constant REQUESTCONFIRMATIONS = 3;
    uint32 private constant NUMWORDS = 1;

    address private s_winnerCurrent;

    event LotteryEnter(address indexed player);
    event RequestRandomWinner(uint256 indexed requestId);
    event WinnerPicked(address indexed winnerAddress);

    constructor(
        address _vrfCoordinator,
        uint256 _entranceFee,
        bytes32 _gasLane,
        uint64 _subscriptionId,
        uint32 _callbackGasLimit
    ) VRFConsumerBaseV2Plus(_vrfCoordinator) {
        i_entranceFee = _entranceFee;
        i_vrfCoordinator = IVRFCoordinatorV2Plus(_vrfCoordinator);
        i_gasLane = _gasLane;
        i_subscriptionId = _subscriptionId;
        i_callbackGasLimit = _callbackGasLimit;
    }

    // Register members (Paid registration)
    function enterLottery() public payable {
        if (msg.value < i_entranceFee) {
            revert Lottery__NotEnoughETHPaid();
        }
        s_players.push(payable(msg.sender));
        emit LotteryEnter(msg.sender);
    }

    // Pick a random winner (Chainlink oracle random number)
    function pickRandomWinner() external {
        uint256 requestId = i_vrfCoordinator.requestRandomWords(
            VRFV2PlusClient.RandomWordsRequest({
                keyHash: i_gasLane,
                subId: i_subscriptionId,
                requestConfirmations: REQUESTCONFIRMATIONS,
                callbackGasLimit: i_callbackGasLimit,
                numWords: NUMWORDS,
                extraArgs: VRFV2PlusClient._argsToBytes(
                    VRFV2PlusClient.ExtraArgsV1({nativePayment: false})
                )
            })
        );
        emit RequestRandomWinner(requestId);
    }

    function fulfillRandomWords(
        //uint256 requestId,
        uint256,
        uint256[] calldata randomWords
    ) internal override {
        uint256 winnerIndex = randomWords[0] % s_players.length;
        address payable winnerAddress = s_players[winnerIndex];
        s_winnerCurrent = winnerAddress;
        (bool success, ) = s_winnerCurrent.call{value: address(this).balance}(
            ""
        );
        if (!success) {
            revert Lottery__FailedTransfer();
        }
        emit WinnerPicked(s_winnerCurrent);
    }

    // Winner to be selected every x minutes (automated)

    function getEntranceFee() public view returns (uint256) {
        return i_entranceFee;
    }

    function getPlayer(uint256 index) public view returns (address) {
        return s_players[index];
    }

    function getWinnerCurrent() public view returns (address) {
        return s_winnerCurrent;
    }
}

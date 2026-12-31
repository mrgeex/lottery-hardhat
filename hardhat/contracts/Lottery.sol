// SPDX-License-Identifier: MIT
pragma solidity ^0.8.7;

import {VRFConsumerBaseV2Plus} from "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import {VRFV2PlusClient} from "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";
import {IVRFCoordinatorV2Plus} from "@chainlink/contracts/src/v0.8/vrf/dev/interfaces/IVRFCoordinatorV2Plus.sol";

error Lottery__NotEnoughETHPaid();
error Lottery__FailedTransfer();
error Lottery__NotOpen();
error Lottery__Unauthorized();
error Lottery__NotReady(
    uint256 currentBalance,
    uint256 numPlayers,
    uint256 lotteryState
);

/**
 * @title simple lottery smart contract
 * @author Mr. Geex
 * @notice This contract makes a decentralized lottery
 * @dev This contract works via VRFConsumerBaseV2Plus (VRF2.5)
 */
contract Lottery is VRFConsumerBaseV2Plus {
    enum LotteryState {
        OPEN,
        CALCULATING
    }

    IVRFCoordinatorV2Plus private immutable i_vrfCoordinator;
    bytes32 private immutable i_gasLane;
    uint256 private immutable i_subscriptionId;
    uint32 private immutable i_callbackGasLimit;
    uint16 private constant REQUESTCONFIRMATIONS = 3;
    uint32 private constant NUMWORDS = 1;

    uint256 private immutable i_entranceFee;
    uint256 private immutable i_interval;
    address private immutable i_forwarder;
    address private s_winnerCurrent;
    address payable[] private s_players;
    LotteryState private s_LotteryState;
    uint256 private s_prevBlockTimeStamp;

    event LotteryEnter(address indexed player);
    event RequestRandomWinner(uint256 indexed requestId);
    event WinnerPicked(address indexed winnerAddress);

    constructor(
        address _vrfCoordinator,
        uint256 _entranceFee,
        bytes32 _gasLane,
        uint256 _subscriptionId,
        uint32 _callbackGasLimit,
        uint256 _interval,
        address _forwarder
    ) VRFConsumerBaseV2Plus(_vrfCoordinator) {
        i_entranceFee = _entranceFee;
        i_vrfCoordinator = IVRFCoordinatorV2Plus(_vrfCoordinator);
        i_gasLane = _gasLane;
        i_subscriptionId = _subscriptionId;
        i_callbackGasLimit = _callbackGasLimit;
        s_LotteryState = LotteryState.OPEN;
        s_prevBlockTimeStamp = block.timestamp;
        i_interval = _interval;
        i_forwarder = _forwarder;
    }

    // Register members (Paid registration)
    function enterLottery() public payable {
        if (msg.value < i_entranceFee) {
            revert Lottery__NotEnoughETHPaid();
        }
        if (s_LotteryState != LotteryState.OPEN) {
            revert Lottery__NotOpen();
        }
        s_players.push(payable(msg.sender));
        emit LotteryEnter(msg.sender);
    }

    /*
     * 1. Check if subscription is funded
     */
    function onReport(bytes calldata metadata, bytes calldata report) external {
        if (msg.sender != i_forwarder) {
            revert Lottery__Unauthorized();
        }
        if (!checkLottery()) {
            revert Lottery__NotReady(
                address(this).balance,
                s_players.length,
                uint256(s_LotteryState)
            );
        }

        requestRandomWords();
    }

    // Pick a random winner (Chainlink oracle random number)
    function requestRandomWords() internal {
        s_LotteryState = LotteryState.CALCULATING;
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
        s_LotteryState = LotteryState.OPEN;
        s_players = new address payable[](0);
        s_prevBlockTimeStamp = block.timestamp;
        if (!success) {
            revert Lottery__FailedTransfer();
        }
        emit WinnerPicked(s_winnerCurrent);
    }

    // Winner to be selected every x minutes (automated)

    /*
     * 1. Check if there are any players and ETH
     * 2. Check if lottery state is OPEN
     * 3. Check if time interval has passed
     */
    function checkLottery() public view returns (bool) {
        bool isOpen = (LotteryState.OPEN == s_LotteryState);
        bool timePassed = ((block.timestamp - s_prevBlockTimeStamp) >
            i_interval);
        bool hasPlayers = (s_players.length > 0);
        bool hasBalance = (address(this).balance > 0);
        return (isOpen && timePassed && hasPlayers && hasBalance);
    }

    function getEntranceFee() public view returns (uint256) {
        return i_entranceFee;
    }

    function getPlayer(uint256 index) public view returns (address) {
        return s_players[index];
    }

    function getWinnerCurrent() public view returns (address) {
        return s_winnerCurrent;
    }

    function getLotteryState() public view returns (LotteryState) {
        return s_LotteryState;
    }

    function getNumWords() public pure returns (uint256) {
        return NUMWORDS;
    }

    function getNumberOfPlayers() public view returns (uint256) {
        return s_players.length;
    }

    function getRequestConfirmation() public pure returns (uint256) {
        return REQUESTCONFIRMATIONS;
    }

    function getInterval() public view returns (uint256) {
        return i_interval;
    }
}

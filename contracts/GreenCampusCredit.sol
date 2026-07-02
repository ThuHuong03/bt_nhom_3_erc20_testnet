// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title GreenCampus Credit (GCC)
/// @notice ERC-20 loyalty token for rewarding sustainable campus activities.
contract GreenCampusCredit is ERC20, ERC20Burnable, Ownable {
    string public constant CURRENCY_NAME = "GreenCampus Credit";
    string public constant CURRENCY_SYMBOL = "GCC";
    uint8 public constant CURRENCY_DECIMALS = 18;

    uint256 public immutable maxSupply;
    uint256 public constant DEMO_CLAIM_AMOUNT = 1000 ether;
    uint256 public totalRewarded;
    uint256 public totalRedeemed;
    uint256 public perkCount;
    uint256 public nextVoucherId;

    struct CampusPerk {
        string code;
        string title;
        uint256 gccCost;
        bool active;
    }

    struct RedemptionVoucher {
        address student;
        uint256 perkId;
        uint256 amount;
        string perkCode;
        string perkTitle;
        uint256 redeemedAt;
        bool used;
    }

    mapping(address => bool) public rewardOperators;
    mapping(address => bool) public demoClaimed;
    mapping(uint256 => CampusPerk) public perks;
    mapping(uint256 => RedemptionVoucher) public vouchers;

    event ParticipantRewarded(
        address indexed participant,
        uint256 amount,
        string actionType,
        address indexed operator
    );
    event PerkRedeemed(
        uint256 indexed voucherId,
        address indexed student,
        uint256 indexed perkId,
        string perkCode,
        string perkTitle,
        uint256 amount,
        uint256 redeemedAt
    );
    event VoucherMarkedUsed(uint256 indexed voucherId, address indexed verifier);
    event RewardOperatorUpdated(address indexed operator, bool enabled);
    event DemoCreditsClaimed(address indexed claimant, uint256 amount);

    modifier onlyRewardOperator() {
        require(rewardOperators[msg.sender] || msg.sender == owner(), "Not reward operator");
        _;
    }

    constructor(address initialOwner, uint256 _maxSupply)
        ERC20(CURRENCY_NAME, CURRENCY_SYMBOL)
        Ownable(initialOwner)
    {
        maxSupply = _maxSupply;
        rewardOperators[initialOwner] = true;
        _seedCampusPerks();
    }

    function decimals() public pure override returns (uint8) {
        return CURRENCY_DECIMALS;
    }

    function currencyInfo()
        external
        view
        returns (string memory currencyName, string memory currencySymbol, uint8 currencyDecimals, uint256 currencyMaxSupply)
    {
        return (name(), symbol(), decimals(), maxSupply);
    }

    function getPerk(uint256 perkId)
        external
        view
        returns (string memory code, string memory title, uint256 gccCost, bool active)
    {
        CampusPerk memory perk = perks[perkId];
        return (perk.code, perk.title, perk.gccCost, perk.active);
    }

    function getVoucher(uint256 voucherId)
        external
        view
        returns (
            address student,
            uint256 perkId,
            uint256 amount,
            string memory perkCode,
            string memory perkTitle,
            uint256 redeemedAt,
            bool used
        )
    {
        RedemptionVoucher memory voucher = vouchers[voucherId];
        return (
            voucher.student,
            voucher.perkId,
            voucher.amount,
            voucher.perkCode,
            voucher.perkTitle,
            voucher.redeemedAt,
            voucher.used
        );
    }

    function setRewardOperator(address operator, bool enabled) external onlyOwner {
        rewardOperators[operator] = enabled;
        emit RewardOperatorUpdated(operator, enabled);
    }

    function rewardParticipant(address participant, uint256 amount, string calldata actionType)
        external
        onlyRewardOperator
    {
        require(participant != address(0), "Invalid participant");
        require(amount > 0, "Amount must be positive");
        require(totalSupply() + amount <= maxSupply, "Exceeds max supply");

        _mint(participant, amount);
        totalRewarded += amount;

        emit ParticipantRewarded(participant, amount, actionType, msg.sender);
    }

    function claimDemoCredits() external {
        require(!demoClaimed[msg.sender], "Demo already claimed");
        require(totalSupply() + DEMO_CLAIM_AMOUNT <= maxSupply, "Exceeds max supply");

        demoClaimed[msg.sender] = true;
        _mint(msg.sender, DEMO_CLAIM_AMOUNT);
        totalRewarded += DEMO_CLAIM_AMOUNT;

        emit DemoCreditsClaimed(msg.sender, DEMO_CLAIM_AMOUNT);
        emit ParticipantRewarded(msg.sender, DEMO_CLAIM_AMOUNT, "DEMO_WELCOME", address(this));
    }

    function redeemPerk(uint256 perkId) external returns (uint256 voucherId) {
        CampusPerk memory perk = perks[perkId];
        require(perk.active, "Perk inactive");
        require(perk.gccCost > 0, "Invalid perk");
        require(balanceOf(msg.sender) >= perk.gccCost, "Insufficient credits");

        _burn(msg.sender, perk.gccCost);
        totalRedeemed += perk.gccCost;

        voucherId = ++nextVoucherId;
        vouchers[voucherId] = RedemptionVoucher({
            student: msg.sender,
            perkId: perkId,
            amount: perk.gccCost,
            perkCode: perk.code,
            perkTitle: perk.title,
            redeemedAt: block.timestamp,
            used: false
        });

        emit PerkRedeemed(
            voucherId,
            msg.sender,
            perkId,
            perk.code,
            perk.title,
            perk.gccCost,
            block.timestamp
        );
    }

    function markVoucherUsed(uint256 voucherId) external onlyOwner {
        RedemptionVoucher storage voucher = vouchers[voucherId];
        require(voucher.student != address(0), "Voucher not found");
        require(!voucher.used, "Voucher already used");

        voucher.used = true;
        emit VoucherMarkedUsed(voucherId, msg.sender);
    }

    function _seedCampusPerks() private {
        _addPerk("FREE_COFFEE", "Ca phe mien phi tai cang tin", 10 ether);
        _addPerk("CAMPUS_LUNCH", "Suat an trua campus", 25 ether);
        _addPerk("WORKSHOP_PASS", "Ve workshop blockchain", 30 ether);
        _addPerk("PRINTING_CREDIT", "100 trang in mien phi", 15 ether);
        _addPerk("MERCH_VOUCHER", "Ao thun / qua tang campus", 40 ether);
    }

    function _addPerk(string memory code, string memory title, uint256 gccCost) private {
        perkCount += 1;
        perks[perkCount] = CampusPerk({
            code: code,
            title: title,
            gccCost: gccCost,
            active: true
        });
    }
}

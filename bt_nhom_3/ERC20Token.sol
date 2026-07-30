// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ERC20Token
/// @notice Bai tap 3: Viet smart contract ERC-20 bang Solidity, chay tren Remix IDE.
/// @dev Trien khai thu cong theo interface IERC20 (khong dung OpenZeppelin).

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
}

contract ERC20Token is IERC20 {
    string public name;
    string public symbol;
    uint8 public decimals;
    uint256 public totalSupply;
    address public owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner can mint");
        _;
    }

    constructor() {
        name = "Student Token";
        symbol = "STK";
        decimals = 18;
        totalSupply = 1_000_000 * 10 ** decimals;
        balanceOf[msg.sender] = totalSupply;
        owner = msg.sender;

        emit Transfer(address(0), msg.sender, totalSupply);
    }

    function transfer(address to, uint256 amount) public override returns (bool) {
        require(to != address(0), "Invalid address");
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");

        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) public override returns (bool) {
        require(spender != address(0), "Invalid address");

        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        require(from != address(0) && to != address(0), "Invalid address");
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Allowance exceeded");

        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;

        emit Transfer(from, to, amount);
        return true;
    }

    /// @notice Owner co the mint them token cho tai khoan bat ky.
    /// @param account Dia chi nhan token.
    /// @param amount So luong token (don vi whole token, se nhan voi 18 decimals).
    function mint(address account, uint256 amount) public onlyOwner {
        require(account != address(0), "Cannot mint to zero address");

        uint256 mintedAmount = amount * 10 ** decimals;
        totalSupply += mintedAmount;
        balanceOf[account] += mintedAmount;

        emit Transfer(address(0), account, mintedAmount);
    }
}

"""Merkle Sum Tree proof-of-reserve demo for stablecoin liabilities.

Homework tasks covered:
3. Implement Merkle Sum Tree Proof of Reserve.
4. Detect insolvency by tampering with a balance and verifying failure.
"""

from __future__ import annotations

from dataclasses import dataclass
import hashlib


# Hash text data into a fixed-length commitment.
def sha256(data: str) -> str:
    """Hash a string with SHA-256 and return a hex digest."""
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


# Represent one customer balance included in the liability tree.
@dataclass(frozen=True)
class Account:
    """One customer liability in smallest currency units, e.g. cents."""

    account_id: str
    balance: int

    # Create the leaf hash that commits to both customer id and balance.
    def leaf_hash(self) -> str:
        return sha256(f"leaf|{self.account_id}|{self.balance}")


# Represent one tree node: hash commitment plus total balance under that node.
@dataclass(frozen=True)
class Node:
    """Merkle Sum Tree node with both commitment hash and liability sum."""

    hash: str
    total: int


# Represent one sibling needed to rebuild the root from a leaf.
@dataclass(frozen=True)
class ProofStep:
    """One sibling on the path from leaf to root."""

    sibling_hash: str
    sibling_total: int
    sibling_side: str


# Combine two child nodes while preserving both hash integrity and sum total.
def combine(left: Node, right: Node) -> Node:
    """Combine two child nodes into one parent node."""
    total = left.total + right.total
    node_hash = sha256(f"node|{left.hash}|{left.total}|{right.hash}|{right.total}")
    return Node(hash=node_hash, total=total)


# Build and query a Merkle Sum Tree for proof-of-reserve liabilities.
class MerkleSumTree:
    """Merkle tree whose root commits to both accounts and total liabilities."""

    # Validate input accounts and build all tree levels immediately.
    def __init__(self, accounts: list[Account]):
        if not accounts:
            raise ValueError("accounts must not be empty")
        if any(account.balance < 0 for account in accounts):
            raise ValueError("balances must not be negative")

        self.accounts = accounts
        self.levels: list[list[Node]] = []
        self._build_tree()

    # Return the published root node containing root hash and total liability.
    @property
    def root(self) -> Node:
        return self.levels[-1][0]

    # Build tree levels from account leaves until one root remains.
    def _build_tree(self) -> None:
        # The first level contains one leaf per customer account.
        current = [
            Node(hash=account.leaf_hash(), total=account.balance)
            for account in self.accounts
        ]
        self.levels.append(current)

        # Each next level combines pairs of nodes until only the root remains.
        while len(current) > 1:
            next_level: list[Node] = []
            for index in range(0, len(current), 2):
                left = current[index]
                if index + 1 >= len(current):
                    # Promote an unpaired node so the sum is not counted twice.
                    next_level.append(left)
                    continue
                next_level.append(combine(left, current[index + 1]))

            self.levels.append(next_level)
            current = next_level

    # Create a proof path so one account can verify inclusion in the root.
    def generate_proof(self, account_index: int) -> list[ProofStep]:
        """Generate an inclusion and sum proof for one account."""
        if account_index < 0 or account_index >= len(self.accounts):
            raise IndexError("account_index out of range")

        proof: list[ProofStep] = []
        index = account_index
        for level in self.levels[:-1]:
            # At each level, store the sibling needed to recompute the parent hash.
            if index % 2 == 0:
                sibling_index = index + 1
                side = "R"
            else:
                sibling_index = index - 1
                side = "L"

            if sibling_index < len(level):
                sibling = level[sibling_index]
                proof.append(
                    ProofStep(
                        sibling_hash=sibling.hash,
                        sibling_total=sibling.total,
                        sibling_side=side,
                    )
                )

            index //= 2

        return proof


# Recompute the Merkle Sum Tree root from one account and its proof path.
def verify_account_proof(
    account: Account,
    proof: list[ProofStep],
    expected_root_hash: str,
    expected_root_total: int,
) -> bool:
    """Verify that an account is included in the published root and liability sum."""
    current = Node(hash=account.leaf_hash(), total=account.balance)

    for step in proof:
        # Rebuild the path upward using the sibling hash, sibling total, and side.
        sibling = Node(hash=step.sibling_hash, total=step.sibling_total)
        if step.sibling_side == "L":
            current = combine(sibling, current)
        elif step.sibling_side == "R":
            current = combine(current, sibling)
        else:
            raise ValueError("sibling_side must be 'L' or 'R'")

    # The proof is valid only if both the final hash and final liability total match.
    return current.hash == expected_root_hash and current.total == expected_root_total


# Compare reserve assets with published liabilities to detect insolvency.
def is_solvent(reserve_assets: int, published_liabilities: int) -> bool:
    """Check whether reserves cover the Merkle Sum Tree liability total."""
    return reserve_assets >= published_liabilities


# Main demo: publish reserve proof, tamper a balance, then show verification failure.
def demo() -> None:
    """Demonstrate proof of reserve and tamper detection."""
    # Demo dataset: four customer liabilities and the exchange's reserve assets.
    accounts = [
        Account("alice", 250),
        Account("bob", 350),
        Account("carol", 150),
        Account("david", 250),
    ]
    reserve_assets = 1_000
    tree = MerkleSumTree(accounts)

    print("=== Stablecoin Proof of Reserve ===")
    print(f"Published root hash : {tree.root.hash}")
    print(f"Published liability : {tree.root.total}")
    print(f"Reserve assets      : {reserve_assets}")
    print(f"Solvent             : {is_solvent(reserve_assets, tree.root.total)}")

    # Bob receives a proof that his balance is included in the published root.
    target_index = 1
    proof = tree.generate_proof(target_index)
    valid = verify_account_proof(
        accounts[target_index],
        proof,
        tree.root.hash,
        tree.root.total,
    )
    print(f"Bob proof valid     : {valid}")

    # If Bob's balance is changed, the old proof no longer matches the root.
    tampered = Account("bob", 700)
    tampered_valid = verify_account_proof(
        tampered,
        proof,
        tree.root.hash,
        tree.root.total,
    )
    # The tampered liability is higher than reserves, showing insolvency.
    tampered_total = tree.root.total - accounts[target_index].balance + tampered.balance
    print()
    print("=== Tamper / Insolvency Check ===")
    print(f"Tampered Bob balance: {tampered.balance}")
    print(f"Tampered proof valid: {tampered_valid}")
    print(f"Tampered liability  : {tampered_total}")
    print(f"Still solvent       : {is_solvent(reserve_assets, tampered_total)}")


if __name__ == "__main__":
    demo()

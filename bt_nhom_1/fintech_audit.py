"""Fintech audit: Merkle trees, inclusion proofs, and hash-linked settlement batches."""

import hashlib


def sha256(data: str) -> str:
    """Hash a string with SHA-256 and return a hex digest."""
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def hash_pair(left: str, right: str) -> str:
    """Combine two hashes (left + right) and hash the result."""
    return sha256(left + right)


class MerkleTree:
    """Build a Merkle tree from a list of transactions."""

    def __init__(self, transactions: list[str]):
        self.transactions = transactions
        self.leaves = [sha256(tx) for tx in transactions]
        self.tree: list[list[str]] = []
        self._build_tree()

    def _build_tree(self) -> None:
        current_layer = self.leaves[:]
        self.tree.append(current_layer)

        while len(current_layer) > 1:
            if len(current_layer) % 2 == 1:
                current_layer.append(current_layer[-1])

            next_layer = []
            for i in range(0, len(current_layer), 2):
                parent_hash = hash_pair(current_layer[i], current_layer[i + 1])
                next_layer.append(parent_hash)

            self.tree.append(next_layer)
            current_layer = next_layer

        self.root = self.tree[-1][0] if self.tree else None

    def generate_proof(self, index: int) -> list[tuple[str, str]]:
        """
        Generate an inclusion proof (sibling path) for the transaction at index.

        Returns a list of (sibling_hash, side) where side is 'L' or 'R'.
        """
        proof: list[tuple[str, str]] = []

        for layer in self.tree[:-1]:
            is_right = index % 2 == 1

            if is_right:
                sibling_idx = index - 1
                side = "L"
            else:
                sibling_idx = min(index + 1, len(layer) - 1)
                side = "R"

            proof.append((layer[sibling_idx], side))
            index //= 2

        return proof


def verify_proof(transaction: str, proof: list[tuple[str, str]], expected_root: str) -> bool:
    """Verify an inclusion proof by recomputing the Merkle root."""
    current_hash = sha256(transaction)

    for sibling_hash, side in proof:
        if side == "L":
            current_hash = hash_pair(sibling_hash, current_hash)
        else:
            current_hash = hash_pair(current_hash, sibling_hash)

    return current_hash == expected_root


class SettlementBatch:
    """A settlement batch linked to the previous batch via hash."""

    def __init__(self, previous_batch_hash: str, transactions: list[str]):
        self.previous_batch_hash = previous_batch_hash
        self.transactions = transactions
        self.merkle_tree = MerkleTree(transactions)
        self.batch_hash = hash_pair(self.previous_batch_hash, self.merkle_tree.root)


def demo() -> None:
    """Demonstrate Merkle tree, proofs, and hash-linked batches."""
    txs = [f"tx{i}" for i in range(1, 9)]
    tree = MerkleTree(txs)

    print("=== Task 1: Merkle tree from 8 transactions ===")
    print(f"Transactions: {txs}")
    print(f"Root: {tree.root}\n")

    print("=== Task 2: Inclusion proof for tx3 (index 2) ===")
    target_index = 2
    proof = tree.generate_proof(target_index)
    for i, (sibling_hash, side) in enumerate(proof, start=1):
        print(f"  Step {i}: sibling ({side}) = {sibling_hash[:32]}...")
    print()

    print("=== Task 3: Verify proof ===")
    valid = verify_proof("tx3", proof, tree.root)
    forged = verify_proof("tx3_fake", proof, tree.root)
    print(f"  tx3 (valid)   : {valid}")
    print(f"  tx3_fake      : {forged}\n")

    print("=== Task 4: Hash-linked settlement batches ===")
    batch1 = SettlementBatch("0", ["A->B: 100", "C->D: 50"])
    batch2 = SettlementBatch(batch1.batch_hash, ["E->F: 200", "G->H: 75"])
    batch3 = SettlementBatch(batch2.batch_hash, ["I->J: 300"])

    for i, batch in enumerate([batch1, batch2, batch3], start=1):
        print(f"  Batch {i}:")
        print(f"    transactions : {batch.transactions}")
        print(f"    prev hash    : {batch.previous_batch_hash[:32]}...")
        print(f"    merkle root  : {batch.merkle_tree.root[:32]}...")
        print(f"    batch hash   : {batch.batch_hash[:32]}...")


if __name__ == "__main__":
    demo()

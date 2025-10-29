/**
 * BoundedQueue_Augmented_Tests.js
 *
 * 擴充測試套件：包含邊界值分析 (BVA)、序列/狀態測試，
 * 以及針對 enqueue() 方法的多重選擇覆蓋 (MCC)。
 */

// ====================================================================
// 類別定義 (CLASS DEFINITION)
// ====================================================================

class BoundedQueue {
    constructor(capacity) {
        if (capacity < 0) {
            throw new RangeError("capacity is less than 0");
        }
        this.capacity = capacity;
        this.elements = [];
        this.size = 0;
        this.front = 0;
        this.back = 0;
    }

    enqueue(element) {
        if (typeof element !== "number" || isNaN(element)) {
            throw new RangeError("element is invalid");
        }
        else if (this.is_full()) {
            throw new Error("queue is full");
        }
        this.size++;
        this.elements[this.back] = element;
        this.back = (this.back + 1) % this.capacity;
    }

    dequeue() {
        if (this.is_empty()) {
            throw new Error("queue is empty");
        }
        this.size--;
        let o = this.elements[this.front];
        this.elements[this.front] = null;
        this.front = (this.front + 1) % this.capacity;
        return o;
    }

    is_empty() {
        return this.size === 0;
    }

    is_full() {
        return this.size === this.capacity;
    }

    toString() {
        let result = "[";
        // Note: This toString implementation traverses based on size, correctly handling wrap-around
        for (let i = 0; i < this.size; i++) {
            result += this.elements[(this.front + i) % this.capacity];
            if (i < this.size - 1) {
                result += ", ";
            }
        }
        result += "] ";
        result += "is_empty(): " + this.is_empty() + ", is_full(): " + this.is_full();
        return result;
    }
}

// ====================================================================
// 測試輔助函式 (TEST HELPERS)
// ====================================================================

function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

function assertThrows(fn, errorType, expectedMessage) {
    let thrown = false;
    try {
        fn();
    } catch (e) {
        thrown = true;
        if (e.constructor !== errorType) {
            throw new Error(`Expected ${errorType.name} but got ${e.constructor.name}: ${expectedMessage}`);
        }
        if (expectedMessage && e.message !== expectedMessage) {
            // We use console.warn for message mismatches if the type is correct
            console.warn(`Warning: Expected message "${expectedMessage}" but got "${e.message}"`);
        }
        return;
    }
    if (!thrown) {
        throw new Error(`Expected ${errorType.name} to be thrown: ${expectedMessage}`);
    }
}

// ====================================================================
// 1. 邊界值分析 (BOUNDARY VALUE ANALYSIS, BVA)
// (測試容量和隊列大小的邊緣狀態)
// ====================================================================

console.log("\n========== 1. BOUNDARY VALUE ANALYSIS (BVA) ==========\n");

// BVA-C1: capacity = -1 (Invalid Boundary)
console.log("Test BVA-C1: constructor with capacity = -1");
try {
    assertThrows(
        () => new BoundedQueue(-1),
        RangeError,
        "capacity is less than 0"
    );
    console.log("✓ PASS: BVA-C1\n");
} catch (e) {
    console.log("✗ FAIL: BVA-C1 -", e.message, "\n");
}

// BVA-C2: capacity = 0 (Minimum Valid Boundary)
console.log("Test BVA-C2: constructor with capacity = 0");
try {
    let bq = new BoundedQueue(0);
    assert(bq.is_empty() === true && bq.is_full() === true, "Capacity 0 queue state mismatch");
    assertThrows(
        () => bq.enqueue(1),
        Error,
        "queue is full"
    );
    console.log("✓ PASS: BVA-C2\n");
} catch (e) {
    console.log("✗ FAIL: BVA-C2 -", e.message, "\n");
}

// BVA-C3: capacity = 1 (Minimal Non-Trivial Boundary)
console.log("Test BVA-C3: constructor with capacity = 1");
try {
    let bq = new BoundedQueue(1);
    assert(bq.capacity === 1 && bq.is_empty() === true, "Capacity 1 initial state mismatch");
    bq.enqueue(10);
    assert(bq.is_full() === true, "Capacity 1 enqueue to full mismatch");
    let result = bq.dequeue();
    assert(result === 10 && bq.is_empty() === true, "Capacity 1 dequeue mismatch");
    console.log("✓ PASS: BVA-C3\n");
} catch (e) {
    console.log("✗ FAIL: BVA-C3 -", e.message, "\n");
}

// BVA-S1: Queue Size = 0 (Empty) -> dequeue()
console.log("Test BVA-S1: dequeue from Empty Queue");
try {
    let bq = new BoundedQueue(5);
    assertThrows(
        () => bq.dequeue(),
        Error,
        "queue is empty"
    );
    console.log("✓ PASS: BVA-S1\n");
} catch (e) {
    console.log("✗ FAIL: BVA-S1 -", e.message, "\n");
}

// BVA-S2: Queue Size = 1 (One element) -> dequeue()
console.log("Test BVA-S2: dequeue from One Element Queue");
try {
    let bq = new BoundedQueue(5);
    bq.enqueue(10);
    let result = bq.dequeue();
    assert(result === 10 && bq.is_empty() === true, "Dequeue from size 1 mismatch");
    console.log("✓ PASS: BVA-S2\n");
} catch (e) {
    console.log("✗ FAIL: BVA-S2 -", e.message, "\n");
}

// BVA-S3: Queue Size = Capacity-1 -> enqueue() (Move to Full)
console.log("Test BVA-S3: enqueue to Capacity-1 Queue (Moves to Full)");
try {
    let bq = new BoundedQueue(5);
    for (let i = 0; i < 4; i++) {
        bq.enqueue(i);
    } // Size = 4 (Capacity-1)
    bq.enqueue(4); // Execute test
    assert(bq.is_full() === true && bq.size === 5, "Enqueue to Capacity-1 mismatch");
    console.log("✓ PASS: BVA-S3\n");
} catch (e) {
    console.log("✗ FAIL: BVA-S3 -", e.message, "\n");
}

// BVA-S4: Queue Size = Full -> dequeue() (Move to Capacity-1)
console.log("Test BVA-S4: dequeue from Full Queue (Moves to Capacity-1)");
try {
    let bq = new BoundedQueue(5);
    for (let i = 0; i < 5; i++) {
        bq.enqueue(i);
    } // Size = 5 (Full)
    let result = bq.dequeue(); // Execute test
    assert(result === 0 && bq.size === 4 && bq.is_full() === false, "Dequeue from Full mismatch");
    console.log("✓ PASS: BVA-S4\n");
} catch (e) {
    console.log("✗ FAIL: BVA-S4 -", e.message, "\n");
}


// ====================================================================
// 2. 序列/狀態測試 (SEQUENCE/STATE-BASED TESTING)
// (測試循環陣列和觀察者配對)
// ====================================================================

console.log("\n========== 2. SEQUENCE/STATE-BASED TESTING ==========\n");

// Wrap-Around Logic Test (Capacity = 5)
console.log("Test SEQ-1: Wrap-Around Logic (Circular Array)");
try {
    let bq = new BoundedQueue(5); // S1: front=0, back=0, size=0

    // S2: Fill the queue
    for (let i = 1; i <= 5; i++) {
        bq.enqueue(i);
    } // front=0, back=0, size=5
    assert(bq.toString().startsWith("[1, 2, 3, 4, 5]"), "SEQ-S2 Fill failed");

    // S3: Remove a few elements (3 times)
    bq.dequeue(); // returns 1
    bq.dequeue(); // returns 2
    bq.dequeue(); // returns 3. front=3, back=0, size=2
    assert(bq.toString().startsWith("[4, 5]"), "SEQ-S3 Dequeue failed");

    // S4: Add new element (back moves from 0 to 1)
    bq.enqueue(6); // front=3, back=1, size=3
    assert(bq.toString().startsWith("[4, 5, 6]"), "SEQ-S4 Enqueue failed");

    // S5: Add new element (back wraps around to 2)
    bq.enqueue(7); // front=3, back=2, size=4
    assert(bq.toString().startsWith("[4, 5, 6, 7]"), "SEQ-S5 Wrap-Around Enqueue failed");

    // S6: Fill up again (back moves to 3)
    bq.enqueue(8); // front=3, back=3, size=5 (Full)
    assert(bq.toString().startsWith("[4, 5, 6, 7, 8]"), "SEQ-S6 Re-fill failed");

    // S7: Dequeue (front moves from 3 to 4)
    bq.dequeue(); // returns 4. front=4, back=3, size=4
    assert(bq.toString().startsWith("[5, 6, 7, 8]"), "SEQ-S7 Dequeue after wrap-around failed");

    // S8: Dequeue remaining (empty queue, back=front)
    bq.dequeue();
    bq.dequeue();
    bq.dequeue();
    bq.dequeue(); // returns 8. front=3, back=3, size=0
    assert(bq.is_empty() === true, "SEQ-S8 Final empty check failed");

    console.log("✓ PASS: SEQ-1 Wrap-Around Logic\n");
} catch (e) {
    console.log("✗ FAIL: SEQ-1 Wrap-Around Logic -", e.message, "\n");
}

// Mutator/Observer Pairs Test
console.log("Test M/O: Mutator/Observer Pairs");
try {
    let bq = new BoundedQueue(2);

    // M/O-1: Enqueue -> is_full (Move to full)
    bq.enqueue(10);
    bq.enqueue(20);
    assert(bq.is_full() === true, "M/O-1: is_full should be true after second enqueue");

    // M/O-2: Dequeue -> is_empty (Move to empty)
    bq.dequeue();
    bq.dequeue();
    assert(bq.is_empty() === true, "M/O-2: is_empty should be true after second dequeue");

    // M/O-3: Enqueue -> toString check
    bq.enqueue(30);
    assert(bq.toString() === "[30] is_empty(): false, is_full(): false", "M/O-3: toString check failed");

    console.log("✓ PASS: M/O Pairs\n");
} catch (e) {
    console.log("✗ FAIL: M/O Pairs -", e.message, "\n");
}


// ====================================================================
// 3. 多重選擇覆蓋 (MULTIPLE CHOICE COVERAGE, MCC) FOR enqueue()
// (E1: Element x E2: State = 3 x 3 = 9 tests)
// ====================================================================

console.log("\n========== 3. MULTIPLE CHOICE COVERAGE (MCC) ==========\n");

const CAPACITY = 3;

// Helper to set state to Partial (Size=2)
function setupPartialQueue(bq) {
    bq.enqueue(1);
    bq.enqueue(2);
    assert(bq.size === 2, "SetupPartialQueue failed");
}

// Helper to set state to Full (Size=3)
function setupFullQueue(bq) {
    bq.enqueue(1);
    bq.enqueue(2);
    bq.enqueue(3);
    assert(bq.is_full() === true, "SetupFullQueue failed");
}

// MCC-1: E-B1 (Valid) x E-B4 (Partial)
console.log("Test MCC-1: Valid x Partial");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupPartialQueue(bq);
    bq.enqueue(10); // Success
    assert(bq.size === 3, "MCC-1 size mismatch");
    console.log("✓ PASS: MCC-1\n");
} catch (e) {
    console.log("✗ FAIL: MCC-1 -", e.message, "\n");
}

// MCC-2: E-B1 (Valid) x E-B5 (Empty)
console.log("Test MCC-2: Valid x Empty");
try {
    let bq = new BoundedQueue(CAPACITY); // Empty
    bq.enqueue(10); // Success
    assert(bq.size === 1, "MCC-2 size mismatch");
    console.log("✓ PASS: MCC-2\n");
} catch (e) {
    console.log("✗ FAIL: MCC-2 -", e.message, "\n");
}

// MCC-3: E-B1 (Valid) x E-B6 (Full)
console.log("Test MCC-3: Valid x Full (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupFullQueue(bq);
    assertThrows(() => bq.enqueue(10), Error, "queue is full");
    assert(bq.size === 3, "MCC-3 size changed");
    console.log("✓ PASS: MCC-3\n");
} catch (e) {
    console.log("✗ FAIL: MCC-3 -", e.message, "\n");
}

// --- E-B2 (Non-Number) Combinations ---

// MCC-4: E-B2 (Non-Number) x E-B4 (Partial)
console.log("Test MCC-4: Non-Number x Partial (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupPartialQueue(bq);
    assertThrows(() => bq.enqueue("a"), RangeError, "element is invalid");
    assert(bq.size === 2, "MCC-4 size changed");
    console.log("✓ PASS: MCC-4\n");
} catch (e) {
    console.log("✗ FAIL: MCC-4 -", e.message, "\n");
}

// MCC-5: E-B2 (Non-Number) x E-B5 (Empty)
console.log("Test MCC-5: Non-Number x Empty (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY); // Empty
    assertThrows(() => bq.enqueue("a"), RangeError, "element is invalid");
    assert(bq.size === 0, "MCC-5 size changed");
    console.log("✓ PASS: MCC-5\n");
} catch (e) {
    console.log("✗ FAIL: MCC-5 -", e.message, "\n");
}

// MCC-6: E-B2 (Non-Number) x E-B6 (Full)
// Note: Element validity check occurs before full check.
console.log("Test MCC-6: Non-Number x Full (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupFullQueue(bq);
    assertThrows(() => bq.enqueue("a"), RangeError, "element is invalid");
    assert(bq.size === 3, "MCC-6 size changed");
    console.log("✓ PASS: MCC-6\n");
} catch (e) {
    console.log("✗ FAIL: MCC-6 -", e.message, "\n");
}

// --- E-B3 (NaN) Combinations ---

// MCC-7: E-B3 (NaN) x E-B4 (Partial)
console.log("Test MCC-7: NaN x Partial (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupPartialQueue(bq);
    assertThrows(() => bq.enqueue(NaN), RangeError, "element is invalid");
    assert(bq.size === 2, "MCC-7 size changed");
    console.log("✓ PASS: MCC-7\n");
} catch (e) {
    console.log("✗ FAIL: MCC-7 -", e.message, "\n");
}

// MCC-8: E-B3 (NaN) x E-B5 (Empty)
console.log("Test MCC-8: NaN x Empty (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY); // Empty
    assertThrows(() => bq.enqueue(NaN), RangeError, "element is invalid");
    assert(bq.size === 0, "MCC-8 size changed");
    console.log("✓ PASS: MCC-8\n");
} catch (e) {
    console.log("✗ FAIL: MCC-8 -", e.message, "\n");
}

// MCC-9: E-B3 (NaN) x E-B6 (Full)
// Note: Element validity check occurs before full check.
console.log("Test MCC-9: NaN x Full (Exception)");
try {
    let bq = new BoundedQueue(CAPACITY);
    setupFullQueue(bq);
    assertThrows(() => bq.enqueue(NaN), RangeError, "element is invalid");
    assert(bq.size === 3, "MCC-9 size changed");
    console.log("✓ PASS: MCC-9\n");
} catch (e) {
    console.log("✗ FAIL: MCC-9 -", e.message, "\n");
}

console.log("\n========== ALL AUGMENTED TESTS COMPLETED ==========\n");
/**
 * Input Space Partitioning Test Suite for BoundedQueue
 * Base Choice Coverage (BCC) Tests
 */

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

// Test helper function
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
        // Optional: Check the exception message for stricter oracle
        if (expectedMessage && e.message !== expectedMessage) {
            console.warn(`Warning: Expected message "${expectedMessage}" but got "${e.message}"`);
        }
        return;
    }
    if (!thrown) {
        throw new Error(`Expected ${errorType.name} to be thrown: ${expectedMessage}`);
    }
}

// ========================================
// CONSTRUCTOR TESTS (BCC)
// C1: capacity value (C-B1: >0 [Base], C-B2: =0, C-B3: <0)
// ========================================

console.log("\n========== CONSTRUCTOR TESTS (BCC) ==========\n");

// Test C-BASE: capacity: C-B1 (Base)
console.log("Test C-BASE (C-B1): constructor with positive capacity (Base Choice)");
try {
    let bq = new BoundedQueue(5);
    // Oracle: Successfully created, size=0, capacity=5, is_empty=true
    assert(bq.capacity === 5 && bq.size === 0 && bq.is_empty() === true, "State mismatch for C-B1");
    console.log("✓ PASS: C-BASE (C-B1)\n");
} catch (e) {
    console.log("✗ FAIL: C-BASE (C-B1) -", e.message, "\n");
}

// Test C-B2: capacity: C-B2
console.log("Test C-B2: constructor with zero capacity");
try {
    let bq = new BoundedQueue(0);
    // Oracle: Successfully created, size=0, capacity=0, is_full=true
    assert(bq.capacity === 0 && bq.size === 0 && bq.is_full() === true, "State mismatch for C-B2");
    console.log("✓ PASS: C-B2 (C-B2)\n");
} catch (e) {
    console.log("✗ FAIL: C-B2 (C-B2) -", e.message, "\n");
}

// Test C-B3: capacity: C-B3
console.log("Test C-B3: constructor with negative capacity (Exception)");
try {
    // Oracle: Throws RangeError
    assertThrows(
        () => new BoundedQueue(-1),
        RangeError,
        "capacity is less than 0"
    );
    console.log("✓ PASS: C-B3 (C-B3)\n");
} catch (e) {
    console.log("✗ FAIL: C-B3 (C-B3) -", e.message, "\n");
}


// ========================================
// ENQUEUE TESTS (BCC)
// E1: element validity (E-B1: Valid [Base], E-B2: Non-number, E-B3: NaN)
// E2: Queue state (E-B4: Partially full [Base], E-B5: Empty, E-B6: Full)
// ========================================

console.log("\n========== ENQUEUE TESTS (BCC) ==========\n");

let capacity_N = 5;

// Test E-BASE: E1:E-B1 (Base), E2:E-B4 (Base)
console.log("Test E-BASE (E-B1, E-B4): Valid element to partially filled queue");
try {
    let bq = new BoundedQueue(capacity_N);
    bq.enqueue(1); // Set state to partially full (size=1)
    
    bq.enqueue(10); // Execute test
    // Oracle: Success, size=2, element added to back
    assert(bq.size === 2 && bq.elements[bq.back === 0 ? capacity_N - 1 : bq.back - 1] === 10, "State mismatch for E-BASE");
    console.log("✓ PASS: E-BASE (E-B1, E-B4)\n");
} catch (e) {
    console.log("✗ FAIL: E-BASE (E-B1, E-B4) -", e.message, "\n");
}

// Test E-B2: E1:E-B2 (Non-Base), E2:E-B4 (Base)
console.log("Test E-B2: Non-number element to partially filled queue (Exception)");
try {
    let bq = new BoundedQueue(capacity_N);
    bq.enqueue(1); // Set state to partially full (size=1)

    // Oracle: Throws RangeError, queue size remains 1
    assertThrows(
        () => bq.enqueue("hello"), // Execute test
        RangeError,
        "element is invalid"
    );
    assert(bq.size === 1, "Queue size should remain unchanged after exception");
    console.log("✓ PASS: E-B2 (E-B2, E-B4)\n");
} catch (e) {
    console.log("✗ FAIL: E-B2 (E-B2, E-B4) -", e.message, "\n");
}

// Test E-B3: E1:E-B3 (Non-Base), E2:E-B4 (Base)
console.log("Test E-B3: NaN element to partially filled queue (Exception)");
try {
    let bq = new BoundedQueue(capacity_N);
    bq.enqueue(1); // Set state to partially full (size=1)

    // Oracle: Throws RangeError, queue size remains 1
    assertThrows(
        () => bq.enqueue(NaN), // Execute test
        RangeError,
        "element is invalid"
    );
    assert(bq.size === 1, "Queue size should remain unchanged after exception");
    console.log("✓ PASS: E-B3 (E-B3, E-B4)\n");
} catch (e) {
    console.log("✗ FAIL: E-B3 (E-B3, E-B4) -", e.message, "\n");
}

// Test E-B5: E1:E-B1 (Base), E2:E-B5 (Non-Base)
console.log("Test E-B5: Valid element to empty queue (State Non-Base)");
try {
    let bq = new BoundedQueue(capacity_N);
    // State is already empty (size=0)

    bq.enqueue(10); // Execute test
    // Oracle: Success, size=1, is_empty=false
    assert(bq.size === 1 && bq.is_empty() === false, "State mismatch for E-B5");
    console.log("✓ PASS: E-B5 (E-B1, E-B5)\n");
} catch (e) {
    console.log("✗ FAIL: E-B5 (E-B1, E-B5) -", e.message, "\n");
}

// Test E-B6: E1:E-B1 (Base), E2:E-B6 (Non-Base)
console.log("Test E-B6: Valid element to full queue (Exception)");
try {
    let bq = new BoundedQueue(capacity_N);
    for (let i = 0; i < capacity_N; i++) {
        bq.enqueue(i); // Set state to full (size=5)
    }

    // Oracle: Throws Error, queue size remains 5
    assertThrows(
        () => bq.enqueue(10), // Execute test
        Error,
        "queue is full"
    );
    assert(bq.size === capacity_N && bq.is_full() === true, "Queue state should remain full after exception");
    console.log("✓ PASS: E-B6 (E-B1, E-B6)\n");
} catch (e) {
    console.log("✗ FAIL: E-B6 (E-B1, E-B6) -", e.message, "\n");
}

// ========================================
// DEQUEUE TESTS (BCC)
// D1: Queue state (D-B1: Partially full [Base], D-B2: Single element, D-B3: Full, D-B4: Empty)
// Note: Dequeue has no formal parameters, only state variables are partitioned.
// ========================================

console.log("\n========== DEQUEUE TESTS (BCC) ==========\n");

// Test D-BASE: D1:D-B1 (Base)
console.log("Test D-BASE (D-B1): Dequeue from partially filled queue (Base Choice)");
try {
    let bq = new BoundedQueue(capacity_N);
    bq.enqueue(10);
    bq.enqueue(20);
    bq.enqueue(30); // State: size=3 (Partially full)
    
    let result = bq.dequeue(); // Execute test
    // Oracle: Returns 10, size=2, front pointer moved
    assert(result === 10 && bq.size === 2 && bq.elements[0] === null && bq.elements[1] === 20, "State mismatch for D-BASE");
    console.log("✓ PASS: D-BASE (D-B1)\n");
} catch (e) {
    console.log("✗ FAIL: D-BASE (D-B1) -", e.message, "\n");
}

// Test D-B2: D1:D-B2 (Non-Base)
console.log("Test D-B2: Dequeue from single-element queue (State Non-Base)");
try {
    let bq = new BoundedQueue(capacity_N);
    bq.enqueue(10); // State: size=1 (Single element)

    let result = bq.dequeue(); // Execute test
    // Oracle: Returns 10, size=0, is_empty=true
    assert(result === 10 && bq.size === 0 && bq.is_empty() === true, "State mismatch for D-B2");
    console.log("✓ PASS: D-B2 (D-B2)\n");
} catch (e) {
    console.log("✗ FAIL: D-B2 (D-B2) -", e.message, "\n");
}

// Test D-B3: D1:D-B3 (Non-Base)
console.log("Test D-B3: Dequeue from full queue (State Non-Base)");
try {
    let bq = new BoundedQueue(capacity_N);
    for (let i = 0; i < capacity_N; i++) {
        bq.enqueue(i); // State: size=5 (Full)
    }
    
    let result = bq.dequeue(); // Execute test
    // Oracle: Returns 0 (the first element), size=4, is_full=false
    assert(result === 0 && bq.size === capacity_N - 1 && bq.is_full() === false, "State mismatch for D-B3");
    console.log("✓ PASS: D-B3 (D-B3)\n");
} catch (e) {
    console.log("✗ FAIL: D-B3 (D-B3) -", e.message, "\n");
}

// Test D-B4: D1:D-B4 (Non-Base)
console.log("Test D-B4: Dequeue from empty queue (Exception)");
try {
    let bq = new BoundedQueue(capacity_N);
    // State is already empty (size=0)

    // Oracle: Throws Error, queue size remains 0
    assertThrows(
        () => bq.dequeue(), // Execute test
        Error,
        "queue is empty"
    );
    assert(bq.size === 0, "Queue size should remain unchanged after exception");
    console.log("✓ PASS: D-B4 (D-B4)\n");
} catch (e) {
    console.log("✗ FAIL: D-B4 (D-B4) -", e.message, "\n");
}

console.log("\n========== ALL BCC TESTS COMPLETED ==========\n");
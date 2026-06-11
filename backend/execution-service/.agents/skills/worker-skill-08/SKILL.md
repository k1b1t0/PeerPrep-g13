---
name: worker-skill-08
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Sống sót qua Flaky Network (Temporary 5xx Resilience) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Sống sót qua Flaky Network (Temporary 5xx Resilience)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Only trigger retry if the error status is >= 500 or if the connection is dropped (e.g. ECONNREFUSED, timeout).
2. If the request succeeds in subsequent retries, extract the result normally and reset error state.

## Implementation Instructions
- Do not modify any code outside of the `processSubmission` function (such as imports, other helper functions, constants, or exports).
- All inline comments and log messages MUST be written in Vietnamese without accents (tieng viet khong dau).
- Ensure that the output object always contains:
  - `room_id`: The ID of the room.
  - `isError`: Boolean indicating if an error occurred.
  - `output`: The execution output or error message.

## Example Design Pattern
When writing code, structure it cleanly:
```javascript
async function processSubmission(submit) {
    // 1. Khoi tao result
    // 2. Ap dung workflow: Sống sót qua Flaky Network (Temporary 5xx Resilience)
    // 3. Tra ve result dung dinh dang
}
```

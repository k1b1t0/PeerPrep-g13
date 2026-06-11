---
name: worker-skill-18
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Tối ưu Bất đồng bộ (Async Loop Safety) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Tối ưu Bất đồng bộ (Async Loop Safety)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Use standard 'for...of' loops or 'for' loops for sequential async calls.
2. Avoid using Array.prototype.forEach with async/await, which triggers concurrent executions without waiting.
3. Ensure every promise is properly awaited or returned.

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
    // 2. Ap dung workflow: Tối ưu Bất đồng bộ (Async Loop Safety)
    // 3. Tra ve result dung dinh dang
}
```

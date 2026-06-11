---
name: worker-skill-02
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Đầu ra tối thiểu (Minimum Output Structure) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Đầu ra tối thiểu (Minimum Output Structure)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. In processSubmission(submit), extract the room_id from the submit payload.
2. Initialize the result object with: room_id, isError (default false), and output (default empty string).
3. Ensure the function returns this object in all code paths (both try and catch blocks).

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
    // 2. Ap dung workflow: Đầu ra tối thiểu (Minimum Output Structure)
    // 3. Tra ve result dung dinh dang
}
```

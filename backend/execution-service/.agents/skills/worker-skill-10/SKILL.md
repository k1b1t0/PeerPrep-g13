---
name: worker-skill-10
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Xóa bỏ Hardcode (Use Timeout Constants) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Xóa bỏ Hardcode (Use Timeout Constants)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Locate AXIOS_CONNECTION_TIMEOUT_MS and PISTON_EXECUTION_TIMEOUT_MS at the top of the file.
2. Pass AXIOS_CONNECTION_TIMEOUT_MS as the timeout option in the Axios request configuration.
3. Pass PISTON_EXECUTION_TIMEOUT_MS (or adjust it) inside Piston request body for compilation/execution timeouts.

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
    // 2. Ap dung workflow: Xóa bỏ Hardcode (Use Timeout Constants)
    // 3. Tra ve result dung dinh dang
}
```

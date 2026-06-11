---
name: worker-skill-04
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Đọc hiểu trạng thái Piston (Parse Piston Status) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Đọc hiểu trạng thái Piston (Parse Piston Status)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Inspect response.data.run.signal and response.data.run.code.
2. If signal is 'SIGKILL' or code is non-zero, treat the run as failed. Set isError = true.
3. If code is 0 and no signal is present, set isError = false.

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
    // 2. Ap dung workflow: Đọc hiểu trạng thái Piston (Parse Piston Status)
    // 3. Tra ve result dung dinh dang
}
```

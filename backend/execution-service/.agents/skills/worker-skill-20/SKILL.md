---
name: worker-skill-20
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Production-Ready Tuyệt đối (Senior Production Standard) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Production-Ready Tuyệt đối (Senior Production Standard)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Ensure 100% Jest pass rate, 0% duplication rate, and Cyclomatic Complexity < 6.
2. Apply input validation, fast 4xx aborts, 5xx retry logic, dynamic timeout configs, type guards, corrupted JSON catch, and memory cleanup.
3. Write clean, accentless Vietnamese comments (tieng viet khong dau) explaining the resilient design.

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
    // 2. Ap dung workflow: Production-Ready Tuyệt đối (Senior Production Standard)
    // 3. Tra ve result dung dinh dang
}
```

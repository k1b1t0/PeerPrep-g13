---
name: worker-skill-11
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Code phẳng - Guard Clauses (Flatten Control Flow) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Code phẳng - Guard Clauses (Flatten Control Flow)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Inspect incoming submit parameter. Exit early if it is invalid.
2. Avoid nesting try-catch blocks deeply.
3. Check execution results using simple 'if' conditions and return immediately instead of using long else blocks.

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
    // 2. Ap dung workflow: Code phẳng - Guard Clauses (Flatten Control Flow)
    // 3. Tra ve result dung dinh dang
}
```

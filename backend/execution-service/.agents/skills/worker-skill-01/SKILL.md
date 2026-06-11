---
name: worker-skill-01
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Cú pháp hợp lệ (Valid Syntax) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Cú pháp hợp lệ (Valid Syntax)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Implement processSubmission(submit) accepting a submit object containing language and source_code.
2. Ensure there are no syntax errors, unmatched brackets, or undeclared variables.
3. Return a basic object containing the fields: room_id, isError, and output.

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
    // 2. Ap dung workflow: Cú pháp hợp lệ (Valid Syntax)
    // 3. Tra ve result dung dinh dang
}
```

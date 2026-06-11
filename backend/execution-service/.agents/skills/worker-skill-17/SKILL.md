---
name: worker-skill-17
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Quản lý Bộ nhớ (Memory Hygiene) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Quản lý Bộ nhớ (Memory Hygiene)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Avoid retaining references to large response objects (like axios response or AST trees) in outer scopes.
2. Explicitly set large variables/objects to null after extracting necessary text outputs.
3. Avoid closures that capture large context scopes.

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
    // 2. Ap dung workflow: Quản lý Bộ nhớ (Memory Hygiene)
    // 3. Tra ve result dung dinh dang
}
```

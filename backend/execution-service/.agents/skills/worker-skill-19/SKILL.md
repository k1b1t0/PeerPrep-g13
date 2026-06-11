---
name: worker-skill-19
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Chỉ số bảo trì tối đa (Maximum Readability) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Chỉ số bảo trì tối đa (Maximum Readability)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Name variables descriptively (e.g. attempt, responseData, executionError).
2. Write clean comments explaining the 'why' rather than 'what' (tieng viet khong dau).
3. Aim to maximize Maintainability Index (>= 80) by keeping complexity low and cohesion high.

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
    // 2. Ap dung workflow: Chỉ số bảo trì tối đa (Maximum Readability)
    // 3. Tra ve result dung dinh dang
}
```

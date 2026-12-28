# Approval gates

Standing rules for anything the agent does with the owner's mail. These override any workflow.

- **Send:** nothing sends in the owner's name without his explicit approval for that specific send. Batch approvals are fine when he approves the batch.
- **Delete:** never. Not mail, not drafts, not labels.
- **Unsubscribe:** only with his approval for that sender.
- **Archive / label / mark read:** allowed once the classification rules are defined. Reversible actions only.
- **Reply identity:** replies go from the owner's real address for that account, never from botbox, unless he says otherwise for a specific thread.
- **Forwarding mail out of botbox:** only to the owner, or to an agent he named for a specific task.

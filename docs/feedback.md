# Feedback delivery

In the Vercel production environment, set `GMAIL_ADDRESS` to the sending account, `GMAIL_APP_PASSWORD` to its app password, and `FEEDBACK_TO` to the recipient. Redeploy after changing these values.

Configure the Vercel Firewall to rate-limit POST requests whose path starts with `/api/feedback`, including the `.js` alias. Use three requests per IP per ten minutes. The hosted limit counts per region and complements the function's per-instance limit.

After rollout, submit feedback from the live form and confirm receipt in the configured inbox.

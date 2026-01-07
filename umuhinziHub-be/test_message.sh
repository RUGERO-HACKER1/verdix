#!/bin/bash
curl -X POST http://localhost:3000/api/contact-messages/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test message to verify the messaging system."
  }'

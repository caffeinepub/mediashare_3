# MediaShare Platform

## Current State
New project with empty backend and default frontend scaffolding.

## Requested Changes (Diff)

### Add
- Public media feed showing all uploaded images and videos
- Upload functionality for any visitor (no login required to upload)
- Internet Identity login
- Admin role: the user whose linked Google identity is dogj2521@gmail.com has delete privileges
- Delete button visible only to the admin user on each media card
- Media metadata: uploader nickname/anonymous label, timestamp, title/caption

### Modify
- Default frontend replaced with media sharing UI

### Remove
- Nothing

## Implementation Plan
1. Use `authorization` component for login + admin role detection
2. Use `blob-storage` component for storing image and video files
3. Backend: store media posts (blob reference, title, uploader, timestamp); expose upload, list, delete (admin only) APIs
4. Frontend: responsive media feed grid, upload modal, admin delete button, login button
5. Admin check: after login, check if the authenticated principal matches the hardcoded admin principal for dogj2521@gmail.com (set via backend config or environment)

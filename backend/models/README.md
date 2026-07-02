# Database Design - ER Diagram Description

## Collections Overview

### 1. User
Stores student and admin accounts.

| Field    | Type     | Description                    |
|----------|----------|--------------------------------|
| _id      | ObjectId | Auto-generated unique ID       |
| name     | String   | Full name of the user          |
| email    | String   | Unique email (used for login)  |
| password | String   | Hashed using bcrypt            |
| role     | String   | 'student' or 'admin'           |
| createdAt| Date     | Auto-added by Mongoose         |
| updatedAt| Date     | Auto-added by Mongoose         |

### 2. Task
Stores tasks created by students.

| Field       | Type     | Description                          |
|-------------|----------|--------------------------------------|
| _id         | ObjectId | Auto-generated unique ID             |
| user        | ObjectId | Ref → User (who created this task)   |
| title       | String   | Task title                           |
| description | String   | Optional task details                |
| status      | String   | 'pending' or 'completed'             |
| priority    | String   | 'low', 'medium', or 'high'           |
| dueDate     | Date     | Optional deadline                    |
| createdAt   | Date     | Auto-added by Mongoose               |
| updatedAt   | Date     | Auto-added by Mongoose               |

### 3. Subject
Stores subjects added by students.

| Field     | Type     | Description                       |
|-----------|----------|-----------------------------------|
| _id       | ObjectId | Auto-generated unique ID          |
| user      | ObjectId | Ref → User (who added this)       |
| name      | String   | Subject name (unique per user)    |
| createdAt | Date     | Auto-added by Mongoose            |

### 4. Attendance
Stores attendance records per subject per student.

| Field     | Type     | Description                           |
|-----------|----------|---------------------------------------|
| _id       | ObjectId | Auto-generated unique ID              |
| user      | ObjectId | Ref → User                            |
| subject   | ObjectId | Ref → Subject                         |
| attended  | Number   | Number of classes attended            |
| total     | Number   | Total number of classes held          |
| createdAt | Date     | Auto-added by Mongoose                |
| updatedAt | Date     | Auto-added by Mongoose                |
| percentage| Virtual  | Calculated as (attended/total) × 100  |

## Relationships

User (1) ──── (N) Task
User (1) ──── (N) Subject
User (1) ──── (N) Attendance
Subject (1) ──── (1) Attendance (per user)

## Key Design Decisions

1. **Attendance linked to Subject**: Each attendance record belongs to exactly one subject. This allows per-subject tracking.

2. **Unique compound indexes**: 
   - Subject: `{ user, name }` — prevents duplicate subject names for same user.
   - Attendance: `{ user, subject }` — one attendance record per subject per user.

3. **Virtual field for percentage**: Not stored in DB. Calculated on-the-fly to avoid data inconsistency.

4. **Password hashing**: Done automatically via Mongoose `pre('save')` hook before saving.

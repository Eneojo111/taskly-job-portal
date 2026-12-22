
/**
 * JOB PORTAL API DOCUMENTATION
 * OpenAPI 3.0.3
 */

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Check API and database health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API and database are running.
 *       503:
 *         description: Database is unavailable.
 */

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new account
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *                 enum: [jobSeeker, employer]
 *               phone:
 *                 type: string
 *                 example: "+2348012345678"
 *     responses:
 *       201:
 *         description: Account registered successfully.
 *       400:
 *         description: Invalid registration data.
 *       409:
 *         description: Email already exists.
 *
 * /auth/login:
 *   post:
 *     summary: Log in to an account
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful.
 *       401:
 *         description: Invalid login credentials.
 *
 * /auth/me:
 *   get:
 *     summary: Get the currently authenticated user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user returned successfully.
 *       401:
 *         description: Authentication required.
 *
 * /auth/logout:
 *   post:
 *     summary: Log out the current user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful.
 *       401:
 *         description: Authentication required.
 */

/**
 * @openapi
 * /users/profile:
 *   get:
 *     summary: Get the current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned successfully.
 *       401:
 *         description: Authentication required.
 *
 *   patch:
 *     summary: Update the current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               headline:
 *                 type: string
 *               bio:
 *                 type: string
 *               location:
 *                 type: string
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully.
 *       401:
 *         description: Authentication required.
 *
 * /users/change-password:
 *   patch:
 *     summary: Change the current user's password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *               newPassword:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password changed successfully.
 *       400:
 *         description: Invalid password information.
 *       401:
 *         description: Authentication required.
 *
 * /users/deactivate:
 *   patch:
 *     summary: Deactivate the current user's account
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deactivated successfully.
 *       401:
 *         description: Authentication required.
 */

/**
 * @openapi
 * /companies:
 *   post:
 *     summary: Create a company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Company created successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Employer permission required.
 *
 * /companies/me:
 *   get:
 *     summary: Get the employer's company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Company returned successfully.
 *
 *   patch:
 *     summary: Update the employer's company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Company updated successfully.
 *
 * /companies/employees:
 *   get:
 *     summary: Get company employees
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Company employees returned successfully.
 *
 * /companies/recruiters:
 *   post:
 *     summary: Add a recruiter to the company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Recruiter added successfully.
 *
 * /companies/recruiters/{recruiterId}:
 *   delete:
 *     summary: Remove a recruiter from the company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recruiterId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recruiter removed successfully.
 *       404:
 *         description: Recruiter not found.
 */

/**
 * @openapi
 * /jobs:
 *   get:
 *     summary: Get all available jobs
 *     description: Public endpoint for searching and filtering open job vacancies.
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search job titles, descriptions, or skills.
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: employmentType
 *         schema:
 *           type: string
 *           enum: [full-time, part-time, contract, internship, temporary]
 *       - in: query
 *         name: workplaceType
 *         schema:
 *           type: string
 *           enum: [onsite, remote, hybrid]
 *       - in: query
 *         name: experienceLevel
 *         schema:
 *           type: string
 *           enum: [entry, junior, mid, senior, lead]
 *       - in: query
 *         name: minSalary
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxSalary
 *         schema:
 *           type: number
 *       - in: query
 *         name: company
 *         schema:
 *           type: string
 *         description: Company MongoDB ID.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, oldest, salaryHigh, salaryLow]
 *           default: newest
 *     responses:
 *       200:
 *         description: Jobs returned successfully.
 *       400:
 *         description: Invalid query parameters.
 *
 *   post:
 *     summary: Create a job vacancy
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     description: Employer or recruiter access required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, category, location, employmentType]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Backend Developer
 *               description:
 *                 type: string
 *               responsibilities:
 *                 type: array
 *                 items:
 *                   type: string
 *               requirements:
 *                 type: array
 *                 items:
 *                   type: string
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               category:
 *                 type: string
 *                 example: Software Development
 *               industry:
 *                 type: string
 *               location:
 *                 type: string
 *                 example: Abuja, Nigeria
 *               workplaceType:
 *                 type: string
 *                 enum: [onsite, remote, hybrid]
 *               employmentType:
 *                 type: string
 *                 enum: [full-time, part-time, contract, internship, temporary]
 *               experienceLevel:
 *                 type: string
 *                 enum: [entry, junior, mid, senior, lead]
 *               salary:
 *                 type: object
 *                 properties:
 *                   min:
 *                     type: number
 *                   max:
 *                     type: number
 *                   currency:
 *                     type: string
 *                     example: NGN
 *                   isNegotiable:
 *                     type: boolean
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *               vacancies:
 *                 type: integer
 *                 minimum: 1
 *               applicationDeadline:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Job created successfully.
 *       400:
 *         description: Job validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /jobs/company/{companyId}:
 *   get:
 *     summary: Get jobs belonging to a company
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: companyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Company jobs returned successfully.
 *       404:
 *         description: Company not found.
 *
 * /jobs/{jobId}:
 *   get:
 *     summary: Get a job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job returned successfully.
 *       404:
 *         description: Job not found.
 *
 *   patch:
 *     summary: Update a job vacancy
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     description: Only an authorized employer or recruiter can update the job.
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               responsibilities:
 *                 type: array
 *                 items:
 *                   type: string
 *               requirements:
 *                 type: array
 *                 items:
 *                   type: string
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               category:
 *                 type: string
 *               industry:
 *                 type: string
 *               location:
 *                 type: string
 *               workplaceType:
 *                 type: string
 *                 enum: [onsite, remote, hybrid]
 *               employmentType:
 *                 type: string
 *                 enum: [full-time, part-time, contract, internship, temporary]
 *               experienceLevel:
 *                 type: string
 *                 enum: [entry, junior, mid, senior, lead]
 *               salary:
 *                 type: object
 *                 properties:
 *                   min:
 *                     type: number
 *                   max:
 *                     type: number
 *                   currency:
 *                     type: string
 *                   isNegotiable:
 *                     type: boolean
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *               vacancies:
 *                 type: integer
 *               applicationDeadline:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Job updated successfully.
 *       400:
 *         description: Invalid job data.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Job not found.
 *
 *   delete:
 *     summary: Delete or archive a job vacancy
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job deleted or archived successfully.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Job not found.
 *
 * /jobs/{jobId}/status:
 *   patch:
 *     summary: Update a job's status
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [draft, open, closed, archived]
 *     responses:
 *       200:
 *         description: Job status updated successfully.
 *       400:
 *         description: Invalid job status.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Job not found.
 */

/**
 * @openapi
 * /applications:
 *   post:
 *     summary: Apply for a job
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     description: Job seeker access required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [jobId]
 *             properties:
 *               jobId:
 *                 type: string
 *                 description: MongoDB ID of the job.
 *               coverLetter:
 *                 type: string
 *                 maxLength: 5000
 *               resumeUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       201:
 *         description: Application submitted successfully.
 *       400:
 *         description: Invalid application data.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Job seeker permission required.
 *       409:
 *         description: Duplicate application.
 *
 * /applications/my-applications:
 *   get:
 *     summary: Get the current job seeker's applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, reviewing, shortlisted, rejected, accepted, withdrawn]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *     responses:
 *       200:
 *         description: Applications returned successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Job seeker permission required.
 *
 * /applications/company:
 *   get:
 *     summary: Get applications for the employer's company
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     description: Employer or recruiter access required.
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, reviewing, shortlisted, rejected, accepted, withdrawn]
 *       - in: query
 *         name: jobId
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Company applications returned successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /applications/{applicationId}:
 *   get:
 *     summary: Get an application by ID
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application returned successfully.
 *       403:
 *         description: You cannot access this application.
 *       404:
 *         description: Application not found.
 *
 * /applications/{applicationId}/withdraw:
 *   patch:
 *     summary: Withdraw a job application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application withdrawn successfully.
 *       403:
 *         description: Job seeker permission required.
 *       404:
 *         description: Application not found.
 *
 * /applications/{applicationId}/status:
 *   patch:
 *     summary: Update an application's status
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     description: Employer or recruiter access required.
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [reviewing, shortlisted, rejected, accepted]
 *               employerNotes:
 *                 type: string
 *                 maxLength: 3000
 *     responses:
 *       200:
 *         description: Application status updated successfully.
 *       400:
 *         description: Invalid application status.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Application not found.
 */

/**
 * @openapi
 * /resumes:
 *   post:
 *     summary: Upload a resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [resume]
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Resume uploaded successfully.
 *       400:
 *         description: Invalid resume file.
 *       401:
 *         description: Authentication required.
 *
 * /resumes/my-resumes:
 *   get:
 *     summary: Get the current user's resumes
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumes returned successfully.
 *
 * /resumes/{resumeId}/download:
 *   get:
 *     summary: Download a resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: resumeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resume downloaded successfully.
 *       404:
 *         description: Resume not found.
 *
 * /resumes/{resumeId}/default:
 *   patch:
 *     summary: Set a resume as the default resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: resumeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Default resume updated successfully.
 *       404:
 *         description: Resume not found.
 *
 * /resumes/{resumeId}:
 *   delete:
 *     summary: Delete a resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: resumeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resume deleted successfully.
 *       404:
 *         description: Resume not found.
 */

/**
 * @openapi
 * /interviews/my-interviews:
 *   get:
 *     summary: Get the current job seeker's interviews
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, rescheduled, completed, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Interviews returned successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Job seeker permission required.
 *
 * /interviews/company:
 *   get:
 *     summary: Get interviews for the employer's company
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, rescheduled, completed, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Company interviews returned successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /interviews:
 *   post:
 *     summary: Schedule an interview
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     description: Employer or recruiter access required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [applicationId, title, scheduledAt, duration, interviewType]
 *             properties:
 *               applicationId:
 *                 type: string
 *               title:
 *                 type: string
 *                 maxLength: 150
 *               description:
 *                 type: string
 *                 maxLength: 3000
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: integer
 *                 minimum: 15
 *                 maximum: 240
 *               interviewType:
 *                 type: string
 *                 enum: [online, onsite, phone]
 *               meetingLink:
 *                 type: string
 *                 format: uri
 *               location:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       201:
 *         description: Interview scheduled successfully.
 *       400:
 *         description: Invalid interview data.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /interviews/{interviewId}:
 *   get:
 *     summary: Get an interview by ID
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interview returned successfully.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Interview not found.
 *
 *   patch:
 *     summary: Update or reschedule an interview
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 150
 *               description:
 *                 type: string
 *                 maxLength: 3000
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: integer
 *                 minimum: 15
 *                 maximum: 240
 *               interviewType:
 *                 type: string
 *                 enum: [online, onsite, phone]
 *               meetingLink:
 *                 type: string
 *                 format: uri
 *               location:
 *                 type: string
 *                 maxLength: 500
 *               interviewerNotes:
 *                 type: string
 *                 maxLength: 3000
 *     responses:
 *       200:
 *         description: Interview updated successfully.
 *       400:
 *         description: Invalid interview information.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Interview not found.
 *
 * /interviews/{interviewId}/complete:
 *   patch:
 *     summary: Mark an interview as completed
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               feedback:
 *                 type: string
 *                 maxLength: 5000
 *     responses:
 *       200:
 *         description: Interview completed successfully.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Interview not found.
 *
 * /interviews/{interviewId}/cancel:
 *   patch:
 *     summary: Cancel an interview
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interview cancelled successfully.
 *       403:
 *         description: Permission denied.
 *       404:
 *         description: Interview not found.
 */

/**
 * @openapi
 * /saved-jobs:
 *   post:
 *     summary: Save a job
 *     tags: [Saved Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Job saved successfully.
 *       409:
 *         description: Job already saved.
 *
 * /saved-jobs/my-saved-jobs:
 *   get:
 *     summary: Get the current user's saved jobs
 *     tags: [Saved Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved jobs returned successfully.
 *
 * /saved-jobs/{savedJobId}:
 *   get:
 *     summary: Get a saved job by ID
 *     tags: [Saved Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: savedJobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Saved job returned successfully.
 *       404:
 *         description: Saved job not found.
 *
 *   delete:
 *     summary: Remove a saved job
 *     tags: [Saved Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: savedJobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Saved job removed successfully.
 *       404:
 *         description: Saved job not found.
 */

/**
 * @openapi
 * /notifications/my-notifications:
 *   get:
 *     summary: Get the current user's notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications returned successfully.
 *
 * /notifications/unread-count:
 *   get:
 *     summary: Get unread notification count
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count returned successfully.
 *
 * /notifications/read-all:
 *   patch:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications marked as read.
 *
 * /notifications/{notificationId}/read:
 *   patch:
 *     summary: Mark one notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification marked as read.
 *       404:
 *         description: Notification not found.
 *
 * /notifications/{notificationId}:
 *   delete:
 *     summary: Delete a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification deleted successfully.
 *       404:
 *         description: Notification not found.
 */

/**
 * @openapi
 * /reports/employer/dashboard:
 *   get:
 *     summary: Get employer dashboard statistics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Employer dashboard returned successfully.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /reports/employer/application-trends:
 *   get:
 *     summary: Get employer application trends
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Application trends returned successfully.
 *       403:
 *         description: Employer or recruiter permission required.
 *
 * /reports/admin/dashboard:
 *   get:
 *     summary: Get platform-wide admin statistics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard returned successfully.
 *       403:
 *         description: Administrator permission required.
 */

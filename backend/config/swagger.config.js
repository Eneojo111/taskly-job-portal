import swaggerJsdoc from "swagger-jsdoc";
import path from "path";

const options = {
  definition: {
    openapi: "3.0.3",

    info: {
      title: "Taskly Job Portal API",
      version: "1.0.0",
      description: `
        API documentation for the Taskly Job Portal Application.

        This API supports job seekers, employers, recruiters,
        and administrators.

        Features include authentication, user management,
        companies, jobs, applications, resumes, interviews,
        saved jobs, notifications, and reports.
      `,
      contact: {
        name: "Taskly API Support",
      },
    },

    servers: [
      {
        url:
          process.env.API_BASE_URL ||
          "http://localhost:5000/api/v1",
        description: process.env.NODE_ENV === "production"
          ? "Production server"
          : "Development server",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token.",
        },
      },
    },

    tags: [
      { name: "Health", description: "API health monitoring" },
      { name: "Authentication", description: "Registration and login" },
      { name: "Users", description: "User profile management" },
      { name: "Companies", description: "Company management" },
      { name: "Jobs", description: "Job management" },
      { name: "Applications", description: "Job application management" },
      { name: "Resumes", description: "Resume management" },
      { name: "Interviews", description: "Interview management" },
      { name: "Saved Jobs", description: "Saved job management" },
      { name: "Notifications", description: "Notification management" },
      { name: "Reports", description: "Reports and analytics" },
    ],
  },

  apis: [
    path.resolve(process.cwd(), "docs/swagger.docs.js"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;